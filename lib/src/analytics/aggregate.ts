export type AggregateByOptions<T, K, R> = {
  // how to derive the group key from an item, eg timeBucket
  getKey: (item: T) => K;
  // fresh entry for a key seen for the first time,
  // eg: { timeBucket: "1-7 days"; success: 0; failure: 0; }
  create: (item: T) => R;
  // fold an item into its group's entry
  aggregate: (entry: R, item: T) => void;
};

export function aggregateBy<T, K, R>(
  items: T[],
  { getKey, create, aggregate }: AggregateByOptions<T, K, R>,
) {
  const groups = new Map<K, R>();

  for (const item of items) {
    const key = getKey(item);
    // key exists ? get entry  : make a new entry
    const entry = groups.get(key) ?? create(item);

    aggregate(entry, item);
    groups.set(key, entry);
  }

  return [...groups.values()];
}
