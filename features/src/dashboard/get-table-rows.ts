import type { DimensionBreakdown } from "./build-dimension-breakdown.js";

type TableRowsOptions<Row> = {
  // the text on the "others" row when only some of it is selected
  // the app writes it, so it can be in any language
  othersLabel: (name: string, selectedCount: number) => string;
  // sort by a filtered number, largest first, `others` always stays last
  // leave it out to keep the order of `allRows`
  rankBy?: (stats: Row) => number;
};

// one row of a dashboard table: its label and its filtered numbers
// `stats` is the row from `filteredRows` with the same id, undefined if no filtered items are in this group
export type TableRow<Row> = {
  id: string;
  label: string;
  stats: Row | undefined;
};

// the rows a dashboard table shows: a label and the filtered numbers
export function getTableRows<Row extends { id: string; name: string }>(
  {
    allRows,
    filteredRows,
    otherIds,
    otherSelectedCount,
  }: DimensionBreakdown<Row>,
  { othersLabel, rankBy }: TableRowsOptions<Row>,
) {
  const onlySomeSelected =
    otherSelectedCount > 0 && otherSelectedCount < otherIds.length;

  const rows: TableRow<Row>[] = allRows.map((row) => ({
    id: row.id,
    label:
      row.id === "others" && onlySomeSelected
        ? othersLabel(row.name, otherSelectedCount)
        : row.name,
    stats: filteredRows.find((filtered) => filtered.id === row.id),
  }));

  if (!rankBy) return rows;

  // a group with no filtered items has no stats, so it counts as 0
  const rank = (row: TableRow<Row>) => (row.stats ? rankBy(row.stats) : 0);

  return [
    ...rows
      .filter((row) => row.id !== "others")
      .sort((a, b) => rank(b) - rank(a)),
    ...rows.filter((row) => row.id === "others"),
  ];
}
