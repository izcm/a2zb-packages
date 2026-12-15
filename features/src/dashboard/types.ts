// these come from useFilters
export type FilterActions<T> = {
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
