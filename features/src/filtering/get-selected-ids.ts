import type { Filter } from "./types.js";

/**
 * Finds the filter with `filterId` and returns the ids of its predicates,
 * eg. the selected statuses.
 *
 * @param filters - all active filters
 * @param filterId - the id of the filter whose predicate ids you want
 * @returns the ids of the filter's predicates, or `[]` if there is no filter with that id
 *
 * @example
 * const filters = [
 *   { id: "status", predicates: [{ id: "open", predicate: isOpen }, { id: "closed", predicate: isClosed }] },
 * ];
 * getSelectedIds(filters, "status"); // ["open", "closed"]
 * getSelectedIds(filters, "city"); // []
 */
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
