import { useState, ReactNode } from "react";

import { capitalize } from "@a2zb/lib";

import { cn } from "@/lib/utils/cn.js";
import { ChevronRight, Funnel, Search } from "@/lib/icons.js";

import { Checkbox } from "@/components/input/Checkbox.js";
import { Dropdown } from "@/components/dropdowns/Dropdown.js";
import { SearchableGallery } from "@/components/navigation/SearchableGallery.js";

import { FilterGroup as FilterChip, filterSearchInput } from "./FilterGroup.js";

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
};

export function FilterBar({ filterGroups, filterRegistry, onToggle }: Props) {
  const activeFilterIds = new Set(filterGroups.map((filter) => filter.id));
  const isActive = (filter: string) => (activeFilterIds.has(filter) ? 1 : 0);

  const filtersSorted = Object.keys(filterRegistry).sort(
    (f1, f2) => isActive(f1) - isActive(f2),
  );

  const [pickedFilterId, setPickedFilterId] = useState<string | null>(null);
  const [stagedPredicateIds, setStagedPredicateIds] = useState<string[]>([]);

  return (
    <>
      {filterGroups.map((filter) => (
        <FilterChip
          key={filter.id}
          id={filter.id}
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

      <div className="vertical-line h-6 self-center" />

      <Dropdown
        trigger={(open, onOpenChange) => (
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={open}
            onClick={() => {
              if (!open) {
                setPickedFilterId(null);
                setStagedPredicateIds([]);
              }
              onOpenChange(!open);
            }}
            className="
              group relative chip border-transparent
              flex items-center gap-3
              px-4 rounded-full text-sm h-10
              hover:border hover:border-accent/20"
          >
            <svg className="pointer-events-none absolute inset-0 size-full group-hover:hidden">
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
            <Funnel size={16} className="text-accent" />+ Add filter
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
            <div className="flex flex-col gap-2 text-sm">
              <SearchableGallery
                className="option-list"
                options={filterRegistry[pickedFilterId]!.options}
                getLabel={(option) => option.label}
                getKey={(option) => option.id}
                searchable={filterRegistry[pickedFilterId]!.searchable}
                syncSearchOnCommit={false}
                onCommit={() => {}}
                textInputProps={{
                  htmlInputProps: {
                    autoFocus: true,
                    // placeholder: "Search status...",
                  },
                  startIcon: <Search size={16} />,
                  className: filterSearchInput,
                }}
                galleryItem={(option) => {
                  const checked = stagedPredicateIds.includes(option.id);
                  return (
                    <label className="flex items-center gap-3 h-10 rounded cursor-pointer hover:bg-lowered/60">
                      <Checkbox
                        checked={checked}
                        onChange={() =>
                          setStagedPredicateIds((prev) =>
                            checked
                              ? prev.filter((id) => id !== option.id)
                              : [...prev, option.id],
                          )
                        }
                      />
                      {filterRegistry[pickedFilterId]!.renderLabel(option.id)}
                    </label>
                  );
                }}
              />

              <div className="horizontal-line" />
              <div className="flex justify-between items-center">
                <span className="text-xs text-subtle">
                  {stagedPredicateIds.length} selected
                </span>
                <button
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
            </div>
          ) : (
            // step 1: pick a filter
            <SearchableGallery
              className="option-list"
              options={filtersSorted}
              onCommit={(option) => setPickedFilterId(option)}
              isDisabled={(option) => isActive(option) === 1}
              galleryItem={(option, handleCommit) => (
                <div
                  onClick={() => handleCommit(option)}
                  className={cn(
                    "flex items-center gap-3 py-2 px-2 cursor-pointer",
                    "hover:bg-lowered/60",
                    option !== filtersSorted[filtersSorted.length - 1] &&
                      "border-b border-faint",
                  )}
                >
                  <span className="text-accent/60 [&>svg]:size-4 [&>svg]:stroke-1.5">
                    {filterRegistry[option]?.icon}
                  </span>
                  {capitalize(option)}
                  <ChevronRight className="ml-auto text-muted" size={16} />
                </div>
              )}
            />
          )
        }
      </Dropdown>
    </>
  );
}
