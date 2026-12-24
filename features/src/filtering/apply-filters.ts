import type { Filter } from "./types.js";

/**
 * Keeps the items that pass every filter.
 * An item passes a filter if it matches any of its predicates (OR), and it must pass every filter (AND).
 * A filter with no predicates is skipped, the same as no filter.
 *
 * @param items - all items to filter, eg orders
 * @param filters - the filters to apply, eg `filters` from `useFilters`
 * @returns the items that pass every filter, or all items if `filters` is empty
 * @example
 * // city is oslo or bergen, and product is coffee
 * applyFilters(orders, [cityFilter, productFilter]);
 */
export function applyFilters<T>(items: T[], filters: Filter<T>[]): T[] {
  // top-level filters use AND (`every`)
  // predicates within each filter use OR (`some`)
  return items.filter((item) =>
    filters.every(
      (filter) =>
        // no predicates means nothing is selected: skip the filter
        filter.predicates.length === 0 ||
        filter.predicates.some(({ predicate }) => predicate(item)),
    ),
  );
}
