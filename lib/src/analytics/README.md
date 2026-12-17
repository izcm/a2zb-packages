# Analytics

Turns a list of raw items into grouped, counted and ranked rows.
Plain data in, plain data out: it does not fetch, filter or render anything.

## Which one do I need?

| I want to                                     | Use                                       |
| --------------------------------------------- | ----------------------------------------- |
| Count how often each value of a field occurs  | [`countFieldValues`](./count.ts)          |
| Group items and calculate something per group | [`aggregateBy`](./aggregate.ts)           |
| Count each value of a field, per group        | [`countByGroup`](./count-by-group.ts)     |
| Keep the top rows and merge the rest into one | [`foldIntoOthers`](./fold-into-others.ts) |

`countByGroup` is `aggregateBy` with the counting already written: every value in `values` starts at 0, and each item adds 1. Use it instead of writing that `create` and `aggregate` yourself.

Parameters, edge cases and small examples are in each function's doc comment.

`countFieldValues` counts over all items at once. `countByGroup` does the same count, but separately for each group, eg orders per status in each city.

## Shared concepts

Words used in this README and in the doc comments.

- **Item**: one raw record, eg an order.
- **Row**: one group after aggregation, eg all orders in Oslo.
- **Row id**: a unique name for the row, eg `"Oslo"`.
- **Others**: all the rows that are not top rows, added together into one row. Its id is always `"others"`.

## How they fit together

items → `aggregateBy` → rows → `foldIntoOthers` → rows ready to show

```ts
import { aggregateBy, foldIntoOthers } from "@a2zb/lib";

// quantity per city: Oslo 4, Bergen 6, Trondheim 3
const cities = aggregateBy(orders, {
  getKey: (o) => o.city,
  create: (o) => ({ id: o.city, city: o.city, quantity: 0 }),
  aggregate: (row, o) => {
    row.quantity += o.quantity;
  },
});

const { rows, otherIds } = foldIntoOthers(cities, {
  limit: 1,
  rankBy: "quantity",
  fieldsToSum: ["quantity"],
  othersFields: (count) => ({ city: `Others ${count}` }),
});
// rows: Bergen 6, Others 7
// otherIds: ["Oslo", "Trondheim"]
```

## Patterns

### Keep the same groups when filters change

**When:** the numbers can change (eg a filter, another time period or a refresh),
but your list or chart should keep showing the same groups.

**How:**

1. Call `foldIntoOthers` without `topIds` to get your first groups.
2. Save the ids of those groups as `topIds`, without `others`.
3. Pass `topIds` in every later call, so no other group takes their place.

**Example:** you show quantity sold per city. The top cities are Bergen, Oslo
and Trondheim, and the rest are in `Others`. When someone filters, you want new
numbers but the same rows in the table. So you pass the same options as before,
now with `topIds`:

```ts
// first call: the top cities are picked for you
const first = foldIntoOthers(cities, options);
const topIds = first.rows.map((r) => r.id).filter((id) => id !== "others");

// after a filter: same options, now with topIds
foldIntoOthers(filteredCities, { ...options, topIds });
```

### Filter by the Others row

**When:** you need to know which rows are inside `Others`.

**How:**

1. Get `otherIds` from `foldIntoOthers`.
2. Keep only the items that belong to one of those ids.

**Example:** a table shows the top cities and an `Others` row. When someone
clicks `Others`, the rest of the dashboard should only show orders from the
cities inside it. Those cities are in `otherIds`:

```ts
const { rows, otherIds } = foldIntoOthers(cities, options);

// Others is clicked: keep only the orders from those cities
// (the row id is the city here, so we compare with order.city)
const othersOrders = orders.filter((order) => otherIds.includes(order.city));
```

### Count the same values in several tables or charts

**When:** a dashboard counts the same values (eg order status) in several places,
but grouped differently (eg per city in a table, per month in a chart).

**How:**

1. Put the values in one list.
2. Call `countByGroup` once per table or chart. Only `getGroup` is different.
3. Pass `groups` if groups with no items should show too, eg every month in a chart.

**Example:** a dashboard shows how many orders were sent and returned, per city in a
table and per month in a chart. Both count the same thing, only `getGroup` is different:

```ts
const STATUSES = ["sent", "returned"] as const;

const perCity = countByGroup(orders, {
  getGroup: (order) => ({ id: order.city }),
  getValue: (order) => order.status,
  values: STATUSES,
});

const perMonth = countByGroup(orders, {
  getGroup: (order) => ({ id: order.month }),
  getValue: (order) => order.status,
  values: STATUSES,
  groups: [{ id: "jan" }, { id: "feb" }, { id: "mar" }],
});
```

## Related

- `@a2zb/react`: `KPI`, `Table` and `InteractiveBarChart` show these rows
