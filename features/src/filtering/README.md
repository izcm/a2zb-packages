# Filtering

Functions for filtering a list of items (eg orders) by what the user has selected, eg city is Oslo and product is coffee.

They store what is selected, change it on a click, and give you the items that match.
They do not fetch or render anything: your app has the items and shows the result.

`useFilters` is imported from `@a2zb/features/filtering/react` and needs React. The rest is plain TypeScript from `@a2zb/features/filtering`.

## Folders

| Folder   | What it is                               | Examples                          |
| -------- | ---------------------------------------- | --------------------------------- |
| `react/` | React hooks that store the filters       | `useFilters`, `useSearchFilters`  |
| `url/`   | Turning filters into URL params and back | `toUrlFilterObj`, `buildFilters`  |

## Which one do I need?

| I want to                                                                                                | Use                                               |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Store the filters of a page                                                                              | [`useFilters`](./react/use-filters.ts)            |
| Select or deselect one value, eg Oslo                                                                    | `toggleFilterPredicate` from `useFilters`         |
| Select or deselect many values with one click                                                            | `toggleOthers` from `useFilters`                  |
| Remove one filter, eg everything selected for city                                                       | `removeFilter` from `useFilters`                  |
| Get the items that match every filter                                                                    | [`applyFilters`](./apply-filters.ts)              |
| Apply the filters of every dimension except one, eg all but city, so a city chart still shows every city | [`applyFiltersExcept`](./apply-filters-except.ts) |
| Know which values are selected, eg to highlight them                                                     | [`getSelectedIds`](./get-selected-ids.ts)         |

Parameters, edge cases and small examples are in each function's doc comment.

## Shared concepts

### Words

- **Item**: one raw record, eg an order.
- **Dimension**: a field you filter by, eg city.
- **Filter**: everything selected in one dimension. Its `id` names the dimension, eg `"city"`.
- **Predicate**: one selected value in a filter, eg Oslo. It has an `id`, eg `"oslo"`, and a function that returns true for the items that match.
- **Filter action**: a function from `useFilters` that changes the filters: `toggleFilterPredicate`, `toggleOthers` or `removeFilter`.

### How a filter works

A filter holds the selected values of one dimension:

```ts
const cityFilter: Filter<Order> = {
  id: "city",
  predicates: [
    { id: "oslo", predicate: (order) => order.city === "oslo" },
    { id: "bergen", predicate: (order) => order.city === "bergen" },
  ],
};
```

An item passes when:

- **it matches any predicate in a filter (OR)**: city is Oslo or Bergen.
- **it passes every filter (AND)**: city is Oslo or Bergen, and product is coffee.

A filter with no predicates is skipped, so every item passes it.

## How they fit together

`useFilters` → filters → `applyFilters` → items to show → click → `toggleFilterPredicate` → new filters → back to `applyFilters`

```tsx
import { applyFilters, getSelectedIds } from "@a2zb/features/filtering";
import { useFilters } from "@a2zb/features/filtering/react";

const CITIES = ["oslo", "bergen", "trondheim"];

function Orders({ orders }: { orders: Order[] }) {
  // 1. store the filters, one useFilters per page
  const { filters, toggleFilterPredicate, removeFilter } = useFilters<Order>();

  // 2. get the items that match, and which cities are selected
  const visibleOrders = applyFilters(orders, filters);
  const selectedCities = getSelectedIds(filters, "city"); // eg ["oslo"]

  return (
    <>
      {CITIES.map((city) => (
        <button
          key={city}
          aria-pressed={selectedCities.includes(city)}
          // 3. change the filters on a click
          onClick={() =>
            toggleFilterPredicate("city", city, (order) => order.city === city)
          }
        >
          {city}
        </button>
      ))}
      <button onClick={() => removeFilter("city")}>All cities</button>
      <p>{visibleOrders.length} orders</p>
    </>
  );
}
```

You never add an empty filter first: the filter action `toggleFilterPredicate` adds the filter on the first click, and removes it when its last value is deselected.

## Patterns

### A chart that sets a filter itself

**When:** someone can click a bar, eg a city, to filter by it, and the other bars should keep their numbers.

**How:** Count the bars with `applyFiltersExcept` and the chart's own filter id. With `applyFilters`, a click on Oslo would make every other city 0. Use `applyFilters` for everything that doesn't set a filter, eg a KPI card.

**Example:** Oslo and coffee are selected:

```ts
// the city chart: only coffee orders, but from every city
const chartOrders = applyFiltersExcept(orders, filters, "city");

// the KPI card: only coffee orders from Oslo
const orderCount = applyFilters(orders, filters).length;
```

### One row that stands for many values

**When:** a table has an `Others` row, and a click on it should select every city inside it.

**How:** Call the filter action `toggleOthers` with the ids inside the row and a function that builds the predicate for one id. If none of them are selected, it selects them all. If some or all are, it deselects them all. Other selected values, eg Oslo, stay as they are.

**Example:** Others holds Hamar and Moss, and Oslo is selected:

```ts
const { filters, toggleOthers } = useFilters<Order>();

const onOthersClick = () =>
  toggleOthers(
    "city",
    ["hamar", "moss"],
    (city) => (order) => order.city === city,
  );

// first click: oslo, hamar and moss are selected
// second click: only oslo is selected
```

Don't call the filter action `toggleFilterPredicate` once per id instead: if only Hamar is selected, that deselects Hamar and selects Moss.

### Start with something selected, or clear everything

**When:** the page should open with a filter on, or needs a "Clear all" button.

**How:** Pass the first filters to `useFilters`. They are only read on the first render, so use `setFilters` from `useFilters` to replace them later. The filter action `removeFilter` removes one filter, and `setFilters([])` removes all of them.

**Example:**

```ts
const { filters, setFilters } = useFilters<Order>([cityFilter]);

const onClearAll = () => setFilters([]);
```

## Related

- [`@a2zb/features/dashboard`](../dashboard/README.md): tables and charts that share these filters. Its `toggleRow` picks the right `useFilters` function for a click
- [`@a2zb/lib` analytics](../../../lib/src/analytics/README.md): turns the filtered items into rows, and gives you the ids inside `Others`
