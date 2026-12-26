/**
 * One selected value of a filter, eg. the status "open".
 */
export type FilterPredicate<T> = {
  /** The selected value, eg. `"open"`. */
  id: string;
  /** Returns true for the items that match this value. */
  predicate: (item: T) => boolean;
};

/**
 * The selected values of one dimension, eg. status.
 *
 * An item passes if it matches any of the predicates (OR),
 * and it must pass every filter (AND).
 *
 * @example
 * const statusFilter: Filter<Order> = {
 *   id: "status",
 *   predicates: [
 *     { id: "open", predicate: (order) => order.status === "open" },
 *     { id: "closed", predicate: (order) => order.status === "closed" },
 *   ],
 * };
 */
export type Filter<T> = {
  /** Names the dimension, eg. `"status"`. */
  id: string;
  /** The selected values. With none, the filter is skipped, as if it wasn't there. */
  predicates: FilterPredicate<T>[];
};

/**
 * The functions that change the filters.
 * In `@a2zb/features`, these usually come from `useFilters`.
 */
export type FilterActions<T> = {
  /** Selects or deselects one predicate in a filter, eg one row in a table. */
  toggleFilterPredicate: (
    filterId: string,
    predicateId: string,
    predicate: (item: T) => boolean,
  ) => void;
  /** Selects or deselects many ids in a filter at once, eg the "Others" row in a table. */
  toggleOthers: (
    filterId: string,
    otherIds: string[],
    buildPredicate: (id: string) => (item: T) => boolean,
  ) => void;
  /** Removes the filter with `filterId`. */
  removeFilter: (filterId: string) => void;
};
