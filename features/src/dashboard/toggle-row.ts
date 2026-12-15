import type { DimensionBreakdown } from "./build-dimension-breakdown.js";

type ToggleRowOptions<T> = {
  filterId: string;
  breakdown: DimensionBreakdown<{ id: string }>;
  buildPredicate: (id: string) => (item: T) => boolean;
  // these come from useFilters
  actions: {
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
};

// selects or deselects the clicked row of a dashboard table
export function toggleRow<T>(
  id: string,
  { filterId, breakdown, buildPredicate, actions }: ToggleRowOptions<T>,
) {
  const { allRows, otherIds, tableSelectedIds } = breakdown;
  const isAdding = !tableSelectedIds.includes(id);

  // this click selects the last row: everything selected = no filter
  if (isAdding && tableSelectedIds.length + 1 === allRows.length) {
    actions.removeFilter(filterId);
  } else if (id === "others") {
    actions.toggleOthers(filterId, otherIds, buildPredicate);
  } else {
    actions.toggleFilterPredicate(filterId, id, buildPredicate(id));
  }
}
