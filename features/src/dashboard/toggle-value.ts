import { isLastToSelect } from "./is-last-to-select.js";
import type { FilterActions } from "./types.js";

type ToggleValueOptions<T> = {
  filterId: string;
  allIds: string[];
  selectedIds: string[];
  buildPredicate: (id: string) => (item: T) => boolean;
  actions: Pick<FilterActions<T>, "toggleFilterPredicate" | "removeFilter">;
};

// selects or deselects a value that has no "Others" row, like a chart legend or a bar
// for table rows, use toggleRow
export function toggleValue<T>(
  id: string,
  {
    filterId,
    allIds,
    selectedIds,
    buildPredicate,
    actions,
  }: ToggleValueOptions<T>,
) {
  // everything selected = no filter
  if (isLastToSelect(id, selectedIds, allIds)) {
    actions.removeFilter(filterId);
  } else {
    actions.toggleFilterPredicate(filterId, id, buildPredicate(id));
  }
}
