import type { DimensionBreakdown } from "./build-dimension-breakdown.js";

/** A row without its `id` and `label`, only its numbers. */
type Stats<Row> = Omit<Row, "id" | "label">;

type DisplayRowsOptions<Row> = {
  /** The label of the "Others" row when only some of it is selected, eg "Others (2 of 5)". Leave it out to keep `label`. */
  partialOthersLabel?: (label: string, selectedCount: number) => string;
  /**
   * Sorts rows by a number from `stats`, largest first, `others` stays last.
   * Leave it out to keep the order of `allRows`.
   */
  rankBy?: (stats: Stats<Row>) => number;
};

/**
 * The return shape, a row with an id, a label and stats.
 */
export type DisplayRow<Row> = {
  id: string;
  label: string;
  /** The numbers of the row with the same id in the breakdown's `filteredRows`, without its `id` and `label`, or `undefined` if none of the filtered items are in this group. */
  stats: Stats<Row> | undefined;
};

/**
 * Turns a dimension breakdown into the rows to show, eg in a table, a chart or a legend.
 * Each row has a `label` to show, `stats` with its numbers, and the `id` to pass to `toggleRow`.
 *
 * @param breakdown - a {@link DimensionBreakdown}, eg from `buildDimensionBreakdown` or a server fetch
 * @param options - `partialOthersLabel` and `rankBy`, both optional, see {@link DisplayRowsOptions}
 * @returns one row per group in `allRows`, ranked if `rankBy` is passed
 */
export function getDisplayRows<Row extends { id: string; label: string }>(
  {
    allRows,
    filteredRows,
    otherIds,
    otherSelectedCount,
  }: DimensionBreakdown<Row>,
  { partialOthersLabel, rankBy }: DisplayRowsOptions<Row> = {},
): DisplayRow<Row>[] {
  // are only some of the ids from "others" selected?
  const onlySomeSelected =
    otherSelectedCount > 0 && otherSelectedCount < otherIds.length;

  // the actual row built
  // UI friendly shape: id, label and stats in its own object
  const rows: DisplayRow<Row>[] = allRows.map((row) => ({
    id: row.id,
    label:
      partialOthersLabel && row.id === "others" && onlySomeSelected
        ? partialOthersLabel(row.label, otherSelectedCount)
        : row.label,
    stats: toStats(filteredRows.find((filtered) => filtered.id === row.id)),
  }));

  // if consumer wish to rank the rows, continue
  // else => return rows with the same rank as allRows
  if (!rankBy) return rows;

  // a group with no filtered items has no stats, so it counts as 0
  const rank = (row: DisplayRow<Row>) => (row.stats ? rankBy(row.stats) : 0);

  // "others" is always last
  return [
    ...rows
      .filter((row) => row.id !== "others") // rank all except for "others"
      .sort((a, b) => rank(b) - rank(a)),
    ...rows.filter((row) => row.id === "others"), // last one
  ];
}

// drops `id` and `label`, which the display row already has
function toStats<Row extends { id: string; label: string }>(
  row: Row | undefined,
): Stats<Row> | undefined {
  if (!row) return undefined;
  const { id, label, ...stats } = row;
  return stats;
}
