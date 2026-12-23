import {
  applyFiltersExcept,
  getSelectedIds,
  type Filter,
} from "../../filtering/index.js";

/** What `buildDimensionBreakdown` returns: which rows to show, their numbers, and which are selected. */
export type DimensionBreakdown<Row extends { id: string }> = {
  /** One row per group, made from all items, without any filters. Decides which rows to show. */
  allRows: Row[];
  /** Made from the items that match all filters except this table's own. Has the numbers to show. A group in `items` may not have a row here. */
  filteredRows: Row[];
  /**
   * Ids of the groups inside `Others`.
   *
   * `aggregate` makes this list, and `buildDimensionBreakdown` returns the same list unchanged.
   * If there is no `Others`, `aggregate` must return `[]`, and then `buildDimensionBreakdown` does too.
   */
  otherIds: string[];
  /**
   * How many of the groups inside `Others` are selected.
   * `getDisplayRows` uses it to label the row when only some are selected, eg "Others (1 selected)".
   *
   * @example `Others` holds contracts A and B. The user clicks `Others`, so both are selected.
   * Then they go to the list view, untick B, and come back to the dashboard: `otherSelectedCount` is now 1.
   *
   * Nothing remembers that A and B came from `Others`: on every call, `otherIds` is worked out
   * again from all the items, and compared with the ids in `filters`.
   */
  otherSelectedCount: number;
  /**
   * Ids of the selected rows. Ids inside `Others` are replaced by `"others"`, so they match the rows in `allRows`.
   *
   * @remarks Usually for highlighting rows in the UI. For filtering logic, `otherIds` is probably
   * the better choice, since it has the actual ids inside `Others`.
   */
  selectedRowIds: string[];
};

/**
 * Makes the rows for one table or chart in a dashboard, and tells you which of them are selected.
 *
 * When a filter changes, the rows and their order stay the same. Only the numbers change:
 * - `allRows` is made from all the items. It decides which rows to show.
 * - `filteredRows` is made from the items that match the filters. It has the numbers to show.
 *
 * The table's own filter is skipped when counting. Example with a table of client contracts:
 * - The user clicks Approved in the status table: the contracts now count only approved items.
 * - The user clicks a contract: the other contracts keep their numbers, so they can be clicked too.
 *
 * Drilldown is not handled here. The dashboard can do it by passing fewer `items`, eg only
 * the ones inside `Others`. The dashboard must then also decide what happens to rows that
 * are already selected. See `plans/thoughts-on-drilldown.md`.
 *
 * @param items - all items, without any filters, eg straight from the database
 * @param filters - any filters that are set on the data, see {@link Filter}
 * @param filterId - id of the filter this table sets, eg `"contract"` for a table of client contracts.
 *   This filter is skipped when counting, and it decides which rows are selected
 * @param aggregate - your function that turns items into `{ rows, otherIds }`. In `a2zb` we use
 *   `aggregateBy` and then `foldIntoOthers` from `@a2zb/lib`. Return `otherIds: []` if you don't use `others`
 * @param limit - how many rows get their own row, the rest go into `others`. Passed on to `aggregate`
 * @returns the rows, and which of them are selected, see {@link DimensionBreakdown}
 */
export function buildDimensionBreakdown<T, Row extends { id: string }>(
  items: T[],
  filters: Filter<T>[],
  filterId: string,
  aggregate: (
    items: T[],
    limit: number,
    topIds?: string[],
  ) => { rows: Row[]; otherIds: string[] },
  limit: number,
): DimensionBreakdown<Row> {
  const { rows: allRows, otherIds } = aggregate(items, limit);

  const topIds = allRows
    .filter((row) => row.id !== "others")
    .map((row) => row.id);

  const { rows: filteredRows } = aggregate(
    applyFiltersExcept(items, filters, filterId),
    limit,
    topIds,
  );

  const selectedIds = getSelectedIds(filters, filterId);

  const otherSelectedCount = otherIds.filter((id) =>
    selectedIds.includes(id),
  ).length;

  return {
    allRows,
    filteredRows,
    otherIds,
    otherSelectedCount,
    selectedRowIds:
      otherSelectedCount > 0
        ? [...selectedIds.filter((id) => !otherIds.includes(id)), "others"]
        : selectedIds,
  };
}
