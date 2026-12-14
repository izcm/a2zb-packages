/**
 * Counts the occurrences of each value of a selected field.
 * Supports strings, numbers and booleans.
 * Numbers and booleans are converted to string keys.
 *
 * @param items - Objects to count values from.
 * @param key - Field to count.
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
  K extends keyof T,
>(items: T[], key: K): Partial<Record<Extract<T[K], string>, number>> {
  return items.reduce<Partial<Record<Extract<T[K], string>, number>>>(
    (counts, item) => {
      const value = item[key] as Extract<T[K], string>;

      counts[value] = (counts[value] ?? 0) + 1;

      return counts;
    },
    {},
  );
}
