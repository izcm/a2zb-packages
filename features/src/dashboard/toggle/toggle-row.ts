import { isLastToSelect } from "./is-last-to-select.js";

/**
 * The functions `toggleRow` calls to change the filters.
 *
 * A "row" is anything that stands for one id, eg. a table row, a bar or a legend item.
 *
 * Usually passed from `useFilters`, but any with these signatures work.
 */
type FilterActions<T> = {
  /** Called when a regular row is toggled. */
  toggleFilterPredicate: (
    filterId: string,
    predicateId: string,
    predicate: (item: T) => boolean,
  ) => void;
  /** Called when the `Others` row is toggled. */
  toggleOthers: (
    filterId: string,
    otherIds: string[],
    buildPredicate: (id: string) => (item: T) => boolean,
  ) => void;
  /** Called when the toggled row is the only unselected row. */
  removeFilter: (filterId: string) => void;
};

/** Options every call needs, with or without an "Others" row. */
type BaseOptions<T> = {
  /** The id of the filter to change, eg `"city"`. */
  filterId: string;
  /** Every row id, including `"others"` if there is one. */
  allIds: string[];
  /** The ids selected now, eg `breakdown.selectedRowIds`. */
  selectedIds: string[];
  /** Builds the predicate for one id, eg `(city) => (order) => order.city === city`. */
  buildPredicate: (id: string) => (item: T) => boolean;
};

/** No "Others" row, eg a fixed list of statuses. */
type WithoutOthers<T> = {
  otherIds?: undefined;
  actions: Pick<FilterActions<T>, "toggleFilterPredicate" | "removeFilter">;
};

/** With an "Others" row: pass `breakdown.otherIds`. */
type WithOthers<T> = { otherIds: string[]; actions: FilterActions<T> };

type ToggleRowOptions<T> = BaseOptions<T> & (WithoutOthers<T> | WithOthers<T>);

/**
 * Selects or deselects the row with `rowId` by picking which filter action to call.
 * A row can be a table row, a bar or a legend item.
 *
 * - If `rowId` is the only unselected id, it calls `removeFilter`, because everything selected shows the same rows as no filter.
 * - If `rowId` is `"others"`, it calls `toggleOthers` with `otherIds`.
 * - Otherwise it calls `toggleFilterPredicate` with `rowId` as the predicate id.
 *
 * Pass `otherIds` when there is an "Others" row, bar or legend item, and leave it out when there isn't.
 *
 * @param rowId - the id of the row to toggle, eg `"oslo"`
 * @param options - the filter, the ids, how to build a predicate and the actions to call
 *
 * @example
 * toggleRow(rowId, {
 *   filterId: "city",
 *   allIds: breakdown.allRows.map((row) => row.id),
 *   selectedIds: breakdown.selectedRowIds,
 *   buildPredicate: (city) => (order) => order.city === city,
 *   otherIds: breakdown.otherIds,
 *   actions: filterActions, // from useFilters
 * });
 */
export function toggleRow<T>(rowId: string, options: ToggleRowOptions<T>) {
  const { filterId, allIds, selectedIds, buildPredicate, actions } = options;

  // everything selected = no filter
  if (isLastToSelect(rowId, { selectedIds, allIds })) {
    actions.removeFilter(filterId);
  } else if (rowId === "others" && options.otherIds) {
    // read from `options` (not the destructured values) so TS narrows to the branch with `toggleOthers`
    options.actions.toggleOthers(filterId, options.otherIds, buildPredicate);
  } else {
    actions.toggleFilterPredicate(filterId, rowId, buildPredicate(rowId));
  }
}
