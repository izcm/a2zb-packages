export type FoldIntoOthersOptions<Row, K extends string> = {
  /** How many rows not to fold into `Others`. */
  limit: number;
  /** Ids to always keep as top rows, so `Others` doesn't change with filters. */
  topIds?: string[];
  /** Field to rank by. */
  rankBy: K;
  /** When constructing `Others`, loop over `rest` and add the values of these fields. */
  fieldsToSum: K[];
  /** The fields of `Others` that are not Id, in K, eg its name / label. */
  othersFields: (c: number) => Omit<Row, "id" | K>;
};

/**
 * Take an aggregation result and decide what are the top rows
 * and which rows can be folded into an `Others` group.
 *
 * For interactive dashboards, consumer can pass topIds to avoid `Otthers` changing
 * depending on filters set.
 *
 * If `topIds` covers every row, you still get an `Others` row with sums of 0.
 * This is on purpose, so the dashboard keeps the same groups when filters change.
 *
 * @param rows - the aggregation result to fold, must have an `id` field
 * @param options - see {@link FoldIntoOthersOptions}
 * @returns an object with:
 *   - `rows`: the top rows, then one `Others` row that holds the sums of the folded rows.
 *     Without `topIds`, if rest has 1 or 0 rows, those rows are returned as normal rows instead.
 *   - `otherIds`: the ids of the rows folded into `Others` ([] when nothing was folded).
 * @example
 * // rows: oslo 4, bergen 6, trondheim 3
 * foldIntoOthers(rows, {
 *   limit: 1,
 *   rankBy: "quantity",
 *   fieldsToSum: ["quantity"],
 *   othersFields: (count) => ({ city: `Others ${count}` }),
 * });
 * // rows: [bergen 6, others 7]
 * // otherIds: ["oslo", "trondheim"]
 */
export function foldIntoOthers<
  K extends string,
  Row extends { id: string } & Record<K, number>,
>(
  rows: Row[],
  {
    limit,
    topIds,
    rankBy,
    fieldsToSum,
    othersFields,
  }: FoldIntoOthersOptions<Row, K>,
) {
  let top: Row[];
  let rest: Row[];

  // if topIds is passed, they are kept as top
  if (topIds) {
    // go through the rows and find the ones corresponding to topIds
    top = topIds
      .map((id) => rows.find((row) => row.id === id))
      .filter((row): row is Row => row != null);
    // rest is whatever is in rows that have id not in topIds
    rest = rows.filter((row) => !topIds.includes(row.id));
  } else {
    // copy the rows and sort so we do not affect the input
    const sorted = [...rows].sort((a, b) => b[rankBy] - a[rankBy]);
    top = sorted.slice(0, limit);
    rest = sorted.slice(limit);
  }

  // topIds passed -> never unfold `Others`
  // if a filter leaves only one row in rest, it still shows as `Others`
  // instead of becoming its own row, so the groups stay the same across filters
  // no topIds and rest is 1 row or less -> unfold it into a normal row
  if (!topIds && rest.length <= 1)
    return { rows: [...top, ...rest], otherIds: [] };

  // for each field specified, sum values of rows in `rest`
  const sums = {} as Record<K, number>;
  for (const field of fieldsToSum) {
    sums[field] = rest.reduce<number>((acc, curr) => acc + curr[field], 0);
  }

  // build `Others`
  const others = { id: "others", ...othersFields(rest.length), ...sums } as Row;

  return { rows: [...top, others], otherIds: rest.map((item) => item.id) };
}
