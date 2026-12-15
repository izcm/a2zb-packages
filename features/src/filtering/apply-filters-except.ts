import { applyFilters } from "./apply-filters.js";
import type { Filter } from "./types.js";

// for a table or chart that sets a filter itself: skip its own filter,
// so the rows that are not selected keep their numbers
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
