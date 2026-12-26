import { useState, type Dispatch, type SetStateAction } from "react";

import { getSelectedIds } from "../get-selected-ids.js";
import type { Filter, FilterActions } from "../types.js";

/** What `useFilters` returns: the filters, and the functions that change them. */
export interface UseFiltersResult<T> extends FilterActions<T> {
  /** The active filters, eg to pass to `applyFilters` or `buildDimensionBreakdown`. */
  filters: Filter<T>[];
  /** Replaces all filters at once, eg to clear them. */
  setFilters: Dispatch<SetStateAction<Filter<T>[]>>;
  /**
   * Selects `predicateId` in the filter with `filterId`, or deselects it if it is selected.
   * Adds the filter if it doesn't exist, and removes it when its last predicate is deselected.
   */
  toggleFilterPredicate: FilterActions<T>["toggleFilterPredicate"];
  /**
   * Selects all of `otherIds` if none of them are selected, and deselects all of them otherwise.
   * Ids that aren't in `otherIds`, eg `"oslo"`, stay as they are.
   */
  toggleOthers: FilterActions<T>["toggleOthers"];
}

/**
 * Holds the active filters of a page, and the functions that change them.
 * Use one per page, and pass the same `filters` to every table, chart and KPI card on it.
 *
 * @param initialFilters - the filters to start with, eg from the URL, or none if left out
 * @returns the filters and the functions that change them, see {@link UseFiltersResult}
 */
export function useFilters<T>(
  initialFilters: Filter<T>[] = [],
): UseFiltersResult<T> {
  const [filters, setFilters] = useState<Filter<T>[]>(initialFilters);

  // adds the predicate if it isn't there, and removes it if it is.
  // a filter whose last predicate is removed is dropped
  function toggleFilterPredicate(
    filterId: string,
    predicateId: string,
    predicate: (item: T) => boolean,
  ) {
    setFilters((current) => {
      const filterExists = current.some((filter) => filter.id === filterId);

      if (!filterExists) {
        return [
          ...current,
          { id: filterId, predicates: [{ id: predicateId, predicate }] },
        ];
      }

      return (
        current
          .map((filter) => {
            // include other existing filters
            if (filter.id !== filterId) return filter;

            const predicateExists = filter.predicates.some(
              (p) => p.id === predicateId,
            );

            // filter id === filterId meaning: this is the filter that has
            // a predicate that is being removed / added
            return {
              id: filter.id,
              predicates: predicateExists
                ? // exists – remove the predicate (de-selected)
                  filter.predicates.filter((p) => p.id !== predicateId)
                : // doesn't exist – add the predicate (selected)
                  [...filter.predicates, { id: predicateId, predicate }],
            };
          })
          // remove any filters that have empty predicates
          .filter((filter) => filter.predicates.length > 0)
      );
    });
  }

  function removeFilter(filterId: string) {
    setFilters((current) => current.filter((filter) => filter.id !== filterId));
  }

  // for one row that stands for many ids, eg the "Others" row in a table.
  // if none of them are selected, select them all. if some or all are,
  // deselect them all so a click always ends in all or nothing.
  //  ids that aren't in otherIds, eg oslo, stay as they are.
  //
  // toggleFilterPredicate can't do this: it flips each id on its own,
  // so a half-selected group would just become a different half.
  function toggleOthers(
    filterId: string,
    otherIds: string[],
    buildPredicate: (id: string) => (item: T) => boolean,
  ) {
    const currentIds = getSelectedIds(filters, filterId);

    const someSelected =
      otherIds.length > 0 && otherIds.some((id) => currentIds.includes(id));

    setFilters((current) => {
      // the ids that are in `otherId`
      // go through the filters
      // for all filters that don't match `filterId`
      //  -> leave them as is
      // for a filter that matches `filterId`
      //  -> filter out any predicate that matches `otherIds`
      const withoutOtherIds = current
        .map((filter) =>
          filter.id !== filterId
            ? filter
            : {
                id: filter.id,
                predicates: filter.predicates.filter(
                  (p) => !otherIds.includes(p.id),
                ),
              },
        )
        // remove any filter that has no predicates
        .filter((filter) => filter.predicates.length > 0);

      // some (or all) were already selected — the strip above already
      // deselected the whole group, nothing left to do.
      if (someSelected) return withoutOtherIds;

      // none were selected: select all of otherIds.
      // the line below replaces the whole filter, so keep what is
      // already selected in it, eg a row picked on its own like oslo
      const survivors =
        withoutOtherIds.find((filter) => filter.id === filterId)?.predicates ??
        [];

      const newPredicates = otherIds.map((id) => ({
        id,
        predicate: buildPredicate(id),
      }));

      return [
        ...withoutOtherIds.filter((filter) => filter.id !== filterId),
        { id: filterId, predicates: [...survivors, ...newPredicates] },
      ];
    });
  }

  return {
    filters,
    setFilters,
    toggleFilterPredicate,
    removeFilter,
    toggleOthers,
  };
}
