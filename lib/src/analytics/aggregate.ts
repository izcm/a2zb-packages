export type AggregateByOptions<T, K, R> = {
  /** The group an item belongs to, eg its city. */
  getKey: (item: T) => K;
  /** An empty row for a new group, eg `{ city: "Oslo", quantity: 0 }`. */
  create: (item: T) => R;
  /** Adds an item to its group's row. Change the row directly, the return value is ignored. */
  aggregate: (entry: R, item: T) => void;
};

/**
 * Groups items by key, and folds every group into one row.
 *
 * `aggregate` runs for every item, also the first one in a group, so `create`
 * should return an empty row (eg `quantity: 0`). `aggregate` must change the row
 * directly, its return value is ignored.
 *
 * Keys are compared like `Map` keys, so objects and arrays don't group.
 * To group by several fields, join them into a string: `${city}:${product}`.
 *
 * @param items - the items to group
 * @param options - see {@link AggregateByOptions}
 * @returns one row per group, in the order the groups first appear in `items`
 * @example
 * aggregateBy(orders, {
 *   getKey: (order) => order.city,
 *   create: (order) => ({ city: order.city, quantity: 0 }),
 *   aggregate: (row, order) => {
 *     row.quantity += order.quantity;
 *   },
 * });
 * // [
 * //   { city: "Oslo", quantity: 4 },
 * //   { city: "Bergen", quantity: 6 },
 * // ]
 */
export function aggregateBy<T, K, R>(
  items: T[],
  { getKey, create, aggregate }: AggregateByOptions<T, K, R>,
) {
  const groups = new Map<K, R>();

  for (const item of items) {
    const key = getKey(item);
    // key exists ? get entry : make a new entry
    const entry = groups.get(key) ?? create(item);

    // consumer decides what aggregating looks like
    // it can be counting, doing a summaztion, or any other operation.
    aggregate(entry, item);
    groups.set(key, entry);
  }

  // no items => `groups` is an empty map => returns []
  return [...groups.values()];
}
