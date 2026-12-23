# Thoughts on drilldown

Status: idea, nothing is built yet.

## Short version

- Drilldown can be added **without rewriting what we have**. It calls `buildDimensionBreakdown` with other input (fewer items), and the function itself stays the same.
- The only change in this package is a small bug fix in `toggleRow`.
- So it is safe to write tests for the current code now. They will still be valid after drilldown is added.

## What we want

A table shows the top contracts, and the rest are in `Others`. The user wants to see which contracts are inside `Others`, and be able to get back out.

```
Acme ticked                     after drill down
Acme     10  ✓                  Acme     10  ✓
Beta      8                     Gamma     3
Others    5     [Drill down]    Delta     2     [← Back]
```

Clicking a row always ticks or unticks it, also `Others`. Drilling down is its own button, so no row behaves differently from the others.

## The rules

1. **Ticking** decides what the dashboard counts. **Drilling** decides which rows you see.
2. Ticked rows come with you when you drill down. The other rows are swapped for what is inside `Others`.
3. If nothing is ticked, the dashboard counts the rows you can see.
4. Back is a button outside the rows, so it can never disappear.

Rule 3 is there because the numbers must match the table. If the table only shows Gamma and Delta while the dashboard counts everything, it looks like the numbers belong to Gamma and Delta.

## What happens if...

| Case                                       | Result                                                                        |
| ------------------------------------------ | ----------------------------------------------------------------------------- |
| Acme is ticked, then you drill down        | Acme comes with you, still ticked. The dashboard still counts only Acme       |
| Nothing is ticked, then you drill down     | You see Gamma and Delta, and the dashboard counts Gamma + Delta               |
| `Others` is ticked, then you drill down    | Gamma and Delta are both ticked                                               |
| You untick Acme inside the drilldown       | Its row stays until you go back, so a misclick is easy to undo                |
| You tick Gamma, then go back               | Gamma is still ticked, and the row says "Others (1 selected)"                 |
| A row in another table is ticked           | It stays ticked, and filters the numbers like it always does                  |
| `Others` has more contracts than the limit | You get a new `Others` inside, and can drill down again. Back goes up one level |

## Why the rows can't come from the filtered items

If clicking `Others` also decided which rows to show, `Others` would expand, the other rows would disappear, and there would be no `Others` row left to click to get back out.

That is why the breakdown has the rows twice: `allRows` decides which rows to show, and `filteredRows` has the numbers. Drilldown needs this too, so keep both.

## What has to change

### In this package

Only [`toggleRow`](../toggle-row.ts). When every row is ticked, it removes the filter, because "everything" is the same as no filter. But `Others` also counts as ticked when only _some_ of it is ticked, so the filter can be removed too early:

```
Acme     10  ✓
Beta      8        <- click this
Others    5  ✓     only Gamma is ticked, Delta is not
```

Expected: Acme + Beta + Gamma. Today: all ticks disappear. The fix:

```ts
const othersPartly =
  otherSelectedCount > 0 && otherSelectedCount < otherIds.length;

if (!othersPartly && isLastToSelect(id, selectedRowIds, allIds)) {
```

### In the dashboard (the app)

A sketch, not run in an app yet:

```tsx
const isContract = (id: string) => (item: Item) => item.contract === id;

// [] = normal table. Every drill down adds a level, Back removes the last one
const [levels, setLevels] = useState<{ ids: string[]; limit: number }[]>([]);
const level = levels.at(-1);

// the contracts table only gets the items of the level you are on
const breakdown = buildDimensionBreakdown(
  level ? items.filter((item) => level.ids.includes(item.contract)) : items,
  filters,
  "contract",
  aggregateByContract,
  level ? level.limit : 5,
);

const drillDown = () => {
  const ticked = breakdown.selectedRowIds.filter((id) => id !== "others");
  setLevels([
    ...levels,
    { ids: [...ticked, ...breakdown.otherIds], limit: 5 + ticked.length },
  ]);
};
const goBack = () => setLevels(levels.slice(0, -1));

// rule 3: the other tables, charts and totals use this instead of `filters`
const nothingTicked = !filters.some((filter) => filter.id === "contract");
const dashboardFilters =
  level && nothingTicked
    ? [
        ...filters,
        {
          id: "drill",
          predicates: level.ids.map((id) => ({ id, predicate: isContract(id) })),
        },
      ]
    : filters;

// toggleRow removes the filter when every row it can see is ticked.
// In a drilldown it can't see all the rows, so use the actions directly
const onRowClick = (id: string) => {
  if (!level) toggleRow(id, { /* same as now */ });
  else if (id === "others")
    actions.toggleOthers("contract", breakdown.otherIds, isContract);
  else actions.toggleFilterPredicate("contract", id, isContract(id));
};
```

If more than one dashboard needs this, it can move into this package as its own function. That is also only adding.

## A simpler version

Instead of swapping rows, show more of them: every click on + raises the limit, eg from 5 to 10.

```ts
5 * (drill + 1)
```

|                         | Drilldown                    | Show more rows |
| ----------------------- | ---------------------------- | -------------- |
| Rows that leave         | the ones that are not ticked | none           |
| Numbers match the table | only with rule 3             | always         |
| Changes in the app      | the sketch above             | one number, one state and two buttons |
| Downside                | more to build                | a longer table |

This could be a first step, since it solves "what is inside `Others`" with very little code.

## Related: reorder when a filter changes

Click Approved in the status table, and the contracts with the most approved should go to the top. Today the numbers change, but the order doesn't.

This does not depend on drilldown. It can be an optional `rankBy` in [`getDisplayRows`](../breakdown/get-display-rows.ts), so tables that don't use it keep the order they have.

## Not decided yet

- Drilldown, or just show more rows?
- A contract inside `Others` can have the most approved. Should it get its own row then, or stay in `Others`? Staying is simplest, because `Others` then always holds the same contracts.

## Tests to write now

These describe what the code already does, and drilldown does not change any of it:

- The rows stay the same when another filter is on
- The rows stay the same when `Others` is ticked
- A filter from another dimension changes the numbers
- The dimension's own filter does not change its numbers
- `selectedRowIds` has `"others"` when something inside it is ticked

When the `toggleRow` bug is fixed, add one more: ticking the last row does not remove the filter when `Others` is only partly ticked.
