export type AggregateByOptions<T, K, R> = {
  // how to derive the group key from an item, eg timeBucket
  getKey: (item: T) => K;
  // fresh entry for a key seen for the first time,
  // eg: { timeBucket: "1-7 days"; success: 0; failure: 0; }
  create: (item: T) => R;
  // fold an item into its group's entry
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
