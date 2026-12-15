import {
  applyFiltersExcept,
  getSelectedIds,
  type Filter,
} from "../filtering/index.js";

export type DimensionBreakdown<Row extends { id: string }> = {
  allRows: Row[];
  filteredRows: Row[];
  // ids of the rows inside "Others"
  otherIds: string[];
  // how many of the ids inside "Others" are selected
  otherSelectedCount: number;
  // one id per selected row, "others" if any id inside it is selected
  tableSelectedIds: string[];
};

// everything a dashboard table needs: rows, filtered rows and what is selected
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
    tableSelectedIds:
      otherSelectedCount > 0
        ? [...selectedIds.filter((id) => !otherIds.includes(id)), "others"]
        : selectedIds,
  };
}
