import type { DimensionBreakdown } from "./build-dimension-breakdown.js";
import { isLastToSelect } from "./is-last-to-select.js";
import type { FilterActions } from "./types.js";

type ToggleRowOptions<T> = {
  filterId: string;
  breakdown: DimensionBreakdown<{ id: string }>;
  buildPredicate: (id: string) => (item: T) => boolean;
  actions: FilterActions<T>;
};

// selects or deselects the clicked row of a dashboard table, also the "Others" row
// for a chart legend or bars, use toggleValue
export function toggleRow<T>(
  id: string,
  { filterId, breakdown, buildPredicate, actions }: ToggleRowOptions<T>,
) {
  const { allRows, otherIds, tableSelectedIds } = breakdown;
  const allIds = allRows.map((row) => row.id);

  // everything selected = no filter
  if (isLastToSelect(id, tableSelectedIds, allIds)) {
    actions.removeFilter(filterId);
  } else if (id === "others") {
    actions.toggleOthers(filterId, otherIds, buildPredicate);
  } else {
    actions.toggleFilterPredicate(filterId, id, buildPredicate(id));
  }
}
