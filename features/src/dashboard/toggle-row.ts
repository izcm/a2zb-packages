import { isLastToSelect } from "./is-last-to-select.js";

// usually the functions from useFilters, but any with these signatures work.
type FilterActions<T> = {
  toggleFilterPredicate: (
    filterId: string,
    id: string,
    predicate: (item: T) => boolean,
  ) => void;
  toggleOthers: (
    filterId: string,
    otherIds: string[],
    buildPredicate: (id: string) => (item: T) => boolean,
  ) => void;
  removeFilter: (filterId: string) => void;
};

type BaseOptions<T> = {
  filterId: string;
  // every id that can be selected, eg `breakdown.allRows.map((row) => row.id)` or a fixed list of statuses
  allIds: string[];
  // the ids selected now, eg `breakdown.selectedRowIds`
  selectedIds: string[];
  buildPredicate: (id: string) => (item: T) => boolean;
};

// no "Others" row, eg a chart legend or bars
type WithoutOthers<T> = {
  otherIds?: undefined;
  actions: Pick<FilterActions<T>, "toggleFilterPredicate" | "removeFilter">;
};

// with an "Others" row: pass `breakdown.otherIds`
type WithOthers<T> = { otherIds: string[]; actions: FilterActions<T> };

type ToggleRowOptions<T> = BaseOptions<T> & (WithoutOthers<T> | WithOthers<T>);

// selects or deselects the clicked row of a table, a bar or a legend item
// pass `otherIds` when there is an "Others" row
export function toggleRow<T>(id: string, options: ToggleRowOptions<T>) {
  const { filterId, allIds, selectedIds, buildPredicate, actions } = options;

  // everything selected = no filter
  if (isLastToSelect(id, { selectedIds, allIds })) {
    actions.removeFilter(filterId);
  } else if (id === "others" && options.otherIds) {
    // read from `options` (not the destructured values) so TS narrows to the branch with `toggleOthers`
    options.actions.toggleOthers(filterId, options.otherIds, buildPredicate);
  } else {
    actions.toggleFilterPredicate(filterId, id, buildPredicate(id));
  }
}
