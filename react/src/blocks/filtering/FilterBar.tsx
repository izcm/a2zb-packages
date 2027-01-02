import { useState, ReactNode } from "react";

import { capitalize } from "@a2zb/lib";

import { ChevronRight, Funnel } from "@/lib/icons.js";

import { Dropdown } from "@/components/dropdowns/Dropdown.js";
import { Gallery } from "@/components/navigation/gallery/Gallery.js";

import { FilterGroup as FilterChip } from "./FilterGroup.js";
import { FilterOptions } from "./FilterOptions.js";

export type ResourceFilterRegistry = Record<
  string,
  {
    searchable: boolean;
    // shown next to the filter's name in the "+ Add filter" dimension list
    icon?: ReactNode;
    // every value that can be picked for this filter — not just the ones
    // currently active. `label` here is plain text used only for the
    // dropdown's search box; `renderLabel` owns the actual visual row
    // (color dot, initials badge, etc).
    options: { id: string; label: string }[];
    renderLabel: (predicateId: string) => ReactNode;
  }
>;

// what the bar needs from each active filter: its id and the ids of its
// checked values. The app's Filter<T> from @a2zb/features fits this as is.
export type ActiveFilter = {
  id: string;
  predicates: { id: string }[];
};

// filterGroups: filters that have some predicate
// filterIds: all filters that are applicable to the resource
type Props = {
  filterGroups: ActiveFilter[];
  filterRegistry: ResourceFilterRegistry;
  onToggle: (filterId: string, predicateId: string) => void;
  // goes on the outermost <div>, eg. "filter-bar" (from ./styles.css)
  className?: string;
};

export function FilterBar({
  filterGroups,
  filterRegistry,
  onToggle,
  className,
}: Props) {
  const activeFilterIds = new Set(filterGroups.map((filter) => filter.id));
  const isActive = (filter: string) => (activeFilterIds.has(filter) ? 1 : 0);

  const filtersSorted = Object.keys(filterRegistry).sort(
    (f1, f2) => isActive(f1) - isActive(f2),
  );

  const [pickedFilterId, setPickedFilterId] = useState<string | null>(null);
  const [stagedPredicateIds, setStagedPredicateIds] = useState<string[]>([]);

  return (
    <div className={className}>
      {filterGroups.map((filter) => (
        <FilterChip
          key={filter.id}
          id={filter.id}
          className="filter-group"
          label={filter.id}
          values={(filterRegistry[filter.id]?.options ?? []).map((option) => ({
            id: option.id,
            content: filterRegistry[filter.id]?.renderLabel(option.id),
          }))}
          isChecked={(id) => filter.predicates.some((p) => p.id === id)}
          onCheckedChange={(predicateId) => onToggle(filter.id, predicateId)}
          getLabel={
            filterRegistry[filter.id]?.searchable
              ? (id) =>
                  filterRegistry[filter.id]?.options.find((o) => o.id === id)
                    ?.label ?? ""
              : undefined
          }
        />
      ))}

      <div data-slot="divider" />

      <Dropdown
        trigger={(open, onOpenChange) => (
          <button
            type="button"
            data-slot="add-filter"
            aria-haspopup="listbox"
            aria-expanded={open}
            onClick={() => {
              if (!open) {
                setPickedFilterId(null);
                setStagedPredicateIds([]);
              }
              onOpenChange(!open);
            }}
            className="relative"
          >
            <svg
              data-slot="outline"
              className="pointer-events-none absolute inset-0 size-full"
            >
              <rect
                x="0.5"
                y="0.5"
                width="calc(100% - 1px)"
                height="calc(100% - 1px)"
                rx="24"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1"
                strokeDasharray="8 6"
                opacity={0.4}
              />
            </svg>
            <Funnel data-slot="icon" size={16} />+ Add filter
          </button>
        )}
        popoverProps={{
          align: "left",
          className: "popover filter-popover",
        }}
      >
        {(close) =>
          pickedFilterId ? (
            // step 2: pick values
            <>
              <FilterOptions
                options={filterRegistry[pickedFilterId]!.options.map(
                  ({ id, label }) => ({
                    id,
                    label,
                    content: filterRegistry[pickedFilterId]!.renderLabel(id),
                  }),
                )}
                searchable={filterRegistry[pickedFilterId]!.searchable}
                isChecked={(id) => stagedPredicateIds.includes(id)}
                onCheckedChange={(id, checked) =>
                  setStagedPredicateIds((prev) =>
                    checked ? [...prev, id] : prev.filter((x) => x !== id),
                  )
                }
              />

              <div data-slot="footer">
                <span data-slot="selected-count">
                  {stagedPredicateIds.length} selected
                </span>
                <button
                  data-slot="done"
                  className="btn btn-primary"
                  onClick={() => {
                    stagedPredicateIds.forEach((id) =>
                      onToggle(pickedFilterId, id),
                    );
                    setPickedFilterId(null);
                    setStagedPredicateIds([]);
                    close();
                  }}
                >
                  Done
                </button>
              </div>
            </>
          ) : (
            // step 1: pick a filter
            <Gallery
              role="listbox"
              className="option-list"
              items={filtersSorted}
              getId={(option) => option}
              onEnter={setPickedFilterId}
              isDisabled={(option) => isActive(option) === 1}
              galleryItem={(option) => (
                <div
                  data-slot="filter-dimension"
                  onClick={() => setPickedFilterId(option)}
                >
                  <span data-slot="icon">{filterRegistry[option]?.icon}</span>
                  {capitalize(option)}
                  <ChevronRight size={16} />
                </div>
              )}
            />
          )
        }
      </Dropdown>
    </div>
  );
}
