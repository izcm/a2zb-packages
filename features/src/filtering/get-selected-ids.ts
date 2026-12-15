import type { Filter } from "./types.js";

// the selected ids of one filter, eg. every selected status
export function getSelectedIds<T>(
  filters: Filter<T>[],
  filterId: string,
): string[] {
  return (
    filters
      .find((filter) => filter.id === filterId)
      ?.predicates.map((p) => p.id) ?? []
  );
}
