import type { DimensionBreakdown } from "./build-dimension-breakdown.js";

type TableRowsOptions = {
  // the text on the "others" row when only some of it is selected
  // the app writes it, so it can be in any language
  othersLabel: (name: string, selectedCount: number) => string;
};

// the rows a dashboard table shows: a label and the filtered numbers
export function getTableRows<Row extends { id: string; name: string }>(
  {
    allRows,
    filteredRows,
    otherIds,
    otherSelectedCount,
  }: DimensionBreakdown<Row>,
  { othersLabel }: TableRowsOptions,
) {
  const onlySomeSelected =
    otherSelectedCount > 0 && otherSelectedCount < otherIds.length;

  return allRows.map((row) => ({
    id: row.id,
    label:
      row.id === "others" && onlySomeSelected
        ? othersLabel(row.name, otherSelectedCount)
        : row.name,
    stats: filteredRows.find((filtered) => filtered.id === row.id),
  }));
}
