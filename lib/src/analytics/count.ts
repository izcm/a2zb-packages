/** The value types countFieldValues can count. */
type Countable = string | number | boolean;

/** The fields of T that hold a string, number or boolean. */
type CountableKeys<T> = {
  [K in keyof T]: T[K] extends Countable ? K : never;
}[keyof T];

/** Each value, as a string key, with its count. */
type FieldCounts<V> = Partial<Record<`${Extract<V, Countable>}`, number>>;

/**
 * Counts the occurrences of each value of a selected field.
 * The field must hold strings, numbers or booleans. Any other field is a type error.
 * Numbers and booleans are converted to string keys.
 *
 * @param items - Objects to count values from.
 * @param key - Field to count. Must hold a string, number or boolean.
 * @returns An object mapping field values to their counts.
 *
 * @example
 * countFieldValues([
 *   { color: "red" },
 *   { color: "blue" },
 *   { color: true },
 *   { color: 2 },
 *   { color: "red" },
 * ], "color");
 * // { red: 2, blue: 1, "true": 1, "2": 1 }
 */
export function countFieldValues<
  T extends Record<string, unknown>,
  K extends CountableKeys<T>,
>(items: T[], key: K): FieldCounts<T[K]> {
  return items.reduce<FieldCounts<T[K]>>((counts, item) => {
    const value = `${item[key]}` as keyof FieldCounts<T[K]>;
    counts[value] = (counts[value] ?? 0) + 1;
    return counts;
  }, {});
}
