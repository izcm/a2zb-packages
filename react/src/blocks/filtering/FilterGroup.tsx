import { ReactNode } from "react";

import { capitalize } from "@a2zb/lib";

import { cn } from "@/lib/utils/cn.js";
import { Cancel, ChevronDown, Search } from "@/lib/icons.js";

import { Checkbox } from "@/components/input/Checkbox.js";
import { Dropdown } from "@/components/dropdowns/Dropdown.js";
import { SearchableGallery } from "@/components/navigation/SearchableGallery.js";

// search box shared by a chip's value list and FilterBar's "+ Add filter" list
export const filterSearchInput = "h-9 rounded-xl bg-accent/4 my-1 mx-auto";

export type FilterGroupProps = {
  id: string;
  label: string;
  // every value that can be picked, not just the selected ones — selection
  // state comes from `isChecked`, not from what's in this list
  values: FilterGroupItem[];
  isChecked: (id: string) => boolean;
  // toggling one value on/off in the dropdown list
  onCheckedChange: (id: string, checked: boolean) => void;
  // plain text to search against, given a value's id — omit for filters
  // that shouldn't be searchable at all (searchable = this being defined)
  getLabel?: (id: string) => string;
};

type FilterGroupItem = {
  id: string;
  content: ReactNode;
};

export function FilterGroup({
  label,
  values,
  isChecked,
  onCheckedChange,
  getLabel,
}: FilterGroupProps) {
  const capitalizedFilterLabel = capitalize(label);

  const checkedCount = values.filter((v) => isChecked(v.id)).length;
  const searchable = getLabel !== undefined;

  // clearing the whole chip (the "x" on the trigger, "Clear all" in the
  // footer) — no separate onRemove callback needed: uncheck everything
  // that's currently checked, same as clicking each one individually.
  function clearAll() {
    values
      .filter((v) => isChecked(v.id))
      .forEach((v) => onCheckedChange(v.id, false));
  }

  // checked items first, so they group together above a divider
  const sortedValues = [...values].sort(
    (a, b) => Number(isChecked(b.id)) - Number(isChecked(a.id)),
  );

  // the one option id that sits right where checked gives way to
  // unchecked — draw the divider directly before it
  const dividerBeforeId = sortedValues.find(
    (value, i) =>
      !isChecked(value.id) && i > 0 && isChecked(sortedValues[i - 1]!.id),
  )?.id;

  return (
    <div className="chip-in flex items-center gap-1.5 rounded-full text-sm">
      <span className="font-medium mr-1.5">{capitalizedFilterLabel}:</span>
      <Dropdown
        trigger={(open, onOpenChange) => (
          <div className="chip justify-center text-fg/90 hover:border-accent">
            <button
              className="flex cursor-pointer items-center gap-6 flex-1 h-full"
              type="button"
              aria-haspopup="listbox"
              aria-label={`${capitalizedFilterLabel} ${checkedCount} selected`}
              aria-expanded={open}
              onClick={() => onOpenChange(!open)}
            >
              <span>
                {values.filter((v) => isChecked(v.id)).length} selected
              </span>
              <ChevronDown size={16} className={cn(open && "rotate-180")} />
            </button>

            <div className="w-px bg-accent/20 h-1/2 self-center" />

            <button
              type="button"
              aria-label={`Remove ${capitalizedFilterLabel} filter`}
              className="hover:text-accent-strong h-full grid place-items-center"
              onClick={(e) => {
                e.stopPropagation();
                clearAll();
              }}
            >
              <Cancel size={18} />
            </button>
          </div>
        )}
        popoverProps={{
          align: "left",
          className: "popover filter-popover",
        }}
      >
        {(close) => (
          <>
            <div className="flex items-center w-full p-1">
              <span className="font-medium text-sm">
                {capitalizedFilterLabel}
              </span>
              <span className="font-medium ml-auto text-xs text-subtle">
                {checkedCount} selected
              </span>
            </div>

            <SearchableGallery
              options={sortedValues}
              getLabel={(option) => getLabel?.(option.id) ?? option.id}
              searchable={searchable}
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
              className="option-list max-h-80 overflow-y-auto"
              galleryItem={(option) => {
                const checked = isChecked(option.id);
                return (
                  <>
                    {option.id === dividerBeforeId && (
                      <div className="horizontal-line my-1" />
                    )}
                    <label className="flex items-center gap-3 h-10 rounded cursor-pointer hover:bg-lowered/60">
                      <Checkbox
                        checked={checked}
                        onChange={() => onCheckedChange(option.id, !checked)}
                      />
                      {option.content}
                    </label>
                  </>
                );
              }}
            />

            <div className="flex flex-col gap-3 py-1">
              <div className="horizontal-line" />
              <div className="flex items-center justify-between">
                <button onClick={clearAll} className="btn btn-menu">
                  Clear all
                </button>

                <div className="flex gap-3 items-center">
                  <span className="font-medium ml-auto text-xs text-subtle">
                    {checkedCount} selected
                  </span>
                  <button onClick={close} className="btn btn-primary">
                    Done
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </Dropdown>
    </div>
  );
}
