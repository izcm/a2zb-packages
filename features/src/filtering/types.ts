/**
 * one selected value of a filter, eg. the status "open"
 */
export type FilterPredicate<T> = {
  /** the selected value, eg. `"open"` */
  id: string;
  /** returns true for the items that match this value */
  predicate: (item: T) => boolean;
};

/**
 * the selected values of one dimension, eg. status
 *
 * an item passes if it matches any of the predicates (OR),
 * and it must pass every filter (AND)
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
  /** names the dimension, eg. `"status"` */
  id: string;
  /** the selected values. With none, no item passes, so remove the filter instead */
  predicates: FilterPredicate<T>[];
};
