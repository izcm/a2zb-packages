# Dashboard

Functions for building a dashboard: a page in your app where tables and charts show the same items (eg orders) and share the same filters.

They turn the items into rows (eg one per city), tell you which rows are selected, and update the filters when a row is clicked.
They do not fetch or render anything: your app shows the rows, and `useFilters` stores the filters.

## Coupling

**Tightly coupled to [`filtering`](../filtering/index.ts).** `buildDimensionBreakdown` imports the `Filter` type, `applyFiltersExcept` and `getSelectedIds` from it, so your filters must have the `Filter` shape.

**Not coupled to `@a2zb/lib` analytics, `@a2zb/react` or React.** They work well with this package, but you can make the rows, show them and store the filters in your own way.

## Which one do I need?

| I want to                                                | Use                                                                   |
| -------------------------------------------------------- | --------------------------------------------------------------------- |
| Group items into rows, and know which rows are selected  | [`buildDimensionBreakdown`](./breakdown/build-dimension-breakdown.ts) |
| Give those rows the shape a table, chart or legend needs | [`getDisplayRows`](./breakdown/get-display-rows.ts)                   |
| Select or deselect a clicked row, bar or legend item     | [`toggleRow`](./toggle/toggle-row.ts)                                 |

Pass `otherIds` to `toggleRow` when there is an `Others` row, bar or legend item. Leave it out when there isn't.

If a filter already selects every id, eg from a URL, every row is highlighted. `toggleRow` only removes the filter on the click that selects the last id, so call `removeFilter` for such a filter when the page loads.

Parameters, edge cases and small examples are in each function's doc comment.

## Shared concepts

### Rows

- **Row**: the result of aggregating one group, eg `{ id: "oslo", total: 4 }`. Your own function makes the rows, and every row needs an `id`.
  If this is confusing, read [`@a2zb/lib` analytics](../../../lib/src/analytics/README.md): it explains what a usual row looks like and how it is made.
- **Others**: one row for all the groups that don't get their own. Its id must be `"others"`.

### Filters

- **Dimension**: a field you both group and filter by, eg city.
- **Selected**: a row is selected when its id is in the filter of its dimension. Selecting every row is the same as no filter.

### Breakdown

What `buildDimensionBreakdown` returns for one dimension. It has the rows twice:

- **All rows**: without any filters. They decide which rows to show.
- **Filtered rows**: with the filters from the other dimensions. They have the numbers to show.

## How they fit together

items + filters → `buildDimensionBreakdown` → breakdown → `getDisplayRows` → rows to show → click → `toggleRow` → new filters → back to `buildDimensionBreakdown`

1. `buildDimensionBreakdown` takes your items and the filters\*. It returns the breakdown: the rows, and which of them are selected.
2. `getDisplayRows` takes the breakdown. It returns one `{ id, label, stats }` per row, ready to show in a table, chart or legend.
3. When someone clicks a row, `toggleRow` updates the filters. Then step 1 runs again with the new filters.

\* By "the filters" we mean everything that is selected on the dashboard right now, eg city is Oslo and product is coffee. In code it is a list of `Filter`, usually `filters` from `useFilters`.

```ts
import {
  buildDimensionBreakdown,
  getDisplayRows,
  toggleRow,
} from "@a2zb/features/dashboard";

// filters and actions come from useFilters

// aggregateByCity is your own function: orders in, rows out. It returns eg:
// {
//   rows: [
//     { id: "oslo", label: "Oslo", total: 4 },
//     { id: "bergen", label: "Bergen", total: 3 },
//     { id: "trondheim", label: "Trondheim", total: 2 },
//     { id: "others", label: "Others 2", total: 2 },
//   ],
//   otherIds: ["hamar", "moss"], // the cities inside Others
// }

// 1. get the rows, and which are selected
const breakdown = buildDimensionBreakdown(
  orders,
  filters,
  "city", // the filter this table sets
  aggregateByCity,
  3, // how many cities get their own row, the rest go into Others
);

// 2. make them ready to show in a table
const rows = getDisplayRows(breakdown, {
  // only used when some, but not all, of Others is selected
  partialOthersLabel: (label, selectedCount) =>
    `${label} (${selectedCount} selected)`,
});

// 3. update the filters when a row is clicked
const onRowClick = (id: string) =>
  toggleRow(id, {
    filterId: "city",
    allIds: breakdown.allRows.map((row) => row.id),
    selectedIds: breakdown.selectedRowIds,
    otherIds: breakdown.otherIds,
    buildPredicate: (city) => (order) => order.city === city,
    actions,
  });
```

`aggregateByCity` gets `(items, limit, topIds)` and returns `{ rows, otherIds }`. [`@a2zb/lib` analytics](../../../lib/src/analytics/README.md) shows one way to write it.

## Patterns

### Several tables that filter each other

**When:** a dashboard has more than one table (eg city and product), and a click in one should change the numbers in the others.

**How:** TODO

**Example:** TODO

### Show that only some of Others is selected

**When:** some of the rows inside `Others` are selected, but not all of them.

**How:** TODO

**Example:** TODO

### Filter from a chart legend or a bar

**When:** the values have no `Others` row, eg order status.

**How:** Call `toggleRow` without `otherIds`. `allIds` is every value, eg all statuses.

**Example:** TODO

### Make the rows on the server

**When:** the items are too many to load in the browser (eg tens of thousands, or over ~1 MB), or users shouldn't see the raw items, only the totals. For smaller data, keep it in the browser: every click updates at once, with no request.

**How:** Swap only the `buildDimensionBreakdown` call for an async fetch that returns the same `DimensionBreakdown`. The browser sends the selected ids (eg in the URL), and the server rebuilds the filters with `buildFilters`. It runs one query per table, with every filter except that table's own (eg with `buildPgConditions` from `@a2zb/postgres`). `getDisplayRows`, `toggleRow` and `useFilters` don't change. The UI needs a loading state while it waits.

**Example:** TODO

## Related

- [`@a2zb/lib` analytics](../../../lib/src/analytics/README.md): `aggregateBy` and `foldIntoOthers` are one way to make the rows
- `@a2zb/features/filtering`: `useFilters` (from `filtering/react`) holds the filters
- `@a2zb/react`: `Table` shows the rows, with `selectedRowIds` as `selectedIds`
