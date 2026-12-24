import { applyFilters } from "./apply-filters.js";
import type { Filter } from "./types.js";

/**
 * Applies every filter except the one with `filterId`.
 * For a table or chart that sets a filter itself, so its unselected rows keep their numbers.
 *
 * @param items - all items to filter, eg orders
 * @param filters - all active filters
 * @param filterId - the id of the filter to skip, eg `"city"`
 * @returns the items that pass every other filter
 */
export function applyFiltersExcept<T>(
  items: T[],
  filters: Filter<T>[],
  filterId: string,
): T[] {
  return applyFilters(
    items,
    filters.filter((filter) => filter.id !== filterId),
  );
}
