import { aggregateBy } from "./aggregate.js";

export type CountByGroupOptions<T, G, V extends string> = {
  /** The group an item belongs to. Its fields end up on the row. */
  getGroup: (item: T) => G;
  /** The value to count, eg the status of an order. */
  getValue: (item: T) => V;
  /** Every value there is, so a value with no items is 0 and not missing. */
  values: readonly V[];
  /** Show exactly these groups, in this order, also the ones with no items. */
  allGroups?: G[];
};

/** The group's own fields, the total, and one count per value. */
export type CountRow<G, V extends string> = G & { total: number } & Record<
    V,
    number
  >;

/**
 * Groups items, and counts how often each value occurs in every group.
 *
 * @param items - the items to count
 * @param options - see {@link CountByGroupOptions}
 * @returns one row per group: the group's own fields, `total`, and one count per value
 * @example
 * countByGroup(orders, {
 *   getGroup: (order) => ({ id: order.city }),
 *   getValue: (order) => order.status,
 *   values: ["sent", "returned"],
 * });
 * // [
 * //   { id: "oslo", total: 3, sent: 2, returned: 1 },
 * //   { id: "bergen", total: 1, sent: 1, returned: 0 },
 * // ]
 */
export function countByGroup<T, G extends { id: string }, V extends string>(
  items: T[],
  { getGroup, getValue, values, allGroups }: CountByGroupOptions<T, G, V>,
): CountRow<G, V>[] {
  const emptyRow = (group: G) =>
    ({
      ...group,
      total: 0,
      ...Object.fromEntries(values.map((value) => [value, 0])),
    }) as CountRow<G, V>;

  const rows = aggregateBy(items, {
    getKey: (item) => getGroup(item).id,
    create: (item) => emptyRow(getGroup(item)),
    aggregate: (row, item) => {
      row.total++;
      row[getValue(item)]++;
    },
  });

  // allGroups: show exactly these groups, also the empty ones
  return allGroups
    ? allGroups.map(
        (group) => rows.find((row) => row.id === group.id) ?? emptyRow(group),
      )
    : rows;
}
