import { aggregateBy } from "./aggregate.js";
import { Countable } from "./types.js";

export type CountByGroupOptions<T, G, V extends Countable> = {
  /** The group an item belongs to. Its fields end up on the row. */
  getGroup: (item: T) => G;
  /** The value to count, eg the status of an order. */
  getValue: (item: T) => V;
  /**
   * The values to count. A value with no items is 0 and not missing.
   * Items with any other value are skipped, also in `total`.
   */
  values: readonly V[];
  /** Show exactly these groups, in this order, also the ones with no items. */
  groups?: G[];
};

/** The group's own fields, the total, and one count per value. */
export type CountRow<G, V extends Countable> = G & { total: number } & Record<
    `${V}`,
    number
  >;

/**
 * Groups items, and counts how often each value occurs in every group.
 *
 * Only items with one of the `values` are counted. Other items are skipped, also in
 * `total`. This is on purpose, so `total` is always the sum of the counts next to it.
 * If `total` should include every item, pass every value.
 *
 * Without `groups`, every group in `items` gets a row, even if all its counts are 0.
 * With `groups`, you get exactly those groups, even if they have no items.
 *
 * Values can be strings, numbers or booleans, the same as in `countFieldValues`.
 * In the returned rows, the values become string keys, eg `"5"`.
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
 *
 * @example
 * // same orders, but only "sent" is passed: oslo's returned order is not in `total`
 * countByGroup(orders, {
 *   getGroup: (order) => ({ id: order.city }),
 *   getValue: (order) => order.status,
 *   values: ["sent"],
 * });
 * // [
 * //   { id: "oslo", total: 2, sent: 2 },
 * //   { id: "bergen", total: 1, sent: 1 },
 * // ]
 *
 * @example
 * // how many reviews each product got per star rating
 * countByGroup(reviews, {
 *   getGroup: (review) => ({ id: review.product }),
 *   getValue: (review) => review.stars,
 *   values: [1, 2, 3, 4, 5],
 * });
 * // [
 * //   { id: "coffee", total: 3, "1": 0, "2": 0, "3": 0, "4": 1, "5": 2 },
 * // ]
 */
export function countByGroup<T, G extends { id: string }, V extends Countable>(
  items: T[],
  { getGroup, getValue, values, groups }: CountByGroupOptions<T, G, V>,
): CountRow<G, V>[] {
  // `aggregateBy` needs the instructions on how to create an empty row
  // here an empty row will include all the fields `getGroup` contains, (`id` is mandatory)
  // then, for each value in `values`, the empty row gets a field
  // with that value as its key and a count of 0, eg `coffee: 0`
  const emptyRow = (group: G) =>
    ({
      ...group,
      total: 0,
      ...Object.fromEntries(values.map((value) => [value, 0])),
    }) as CountRow<G, V>;

  // `getKey` is set to `getGroup` since it is the identifier of a single row
  // `emptyRow` initializes what an empty row looks like, all counts set to 0
  // `aggregate`:
  // `getValue` is passed by the consumer and points to the field to count, eg `product`.
  //  whatever is in that field, eg "coffee", becomes a key in the group's row,
  //  and the number next to it is how many items in the group had it:
  //
  //   items in Bergen:  "coffee", "coffee", "tea"
  //   Bergen's row:     { id: "Bergen", total: 3, coffee: 2, tea: 1 }
  const rows = aggregateBy(items, {
    getKey: (item) => getGroup(item).id,
    create: (item) => emptyRow(getGroup(item)),
    aggregate: (row, item) => {
      const value = getValue(item);
      if (!values.includes(value)) return;

      row.total++;
      row[`${value}`]++;
    },
  });

  // groups: show exactly these groups, also the empty ones
  return groups
    ? groups.map(
        (group) => rows.find((row) => row.id === group.id) ?? emptyRow(group),
      )
    : rows;
}
