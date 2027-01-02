import type { ReactNode } from "react";

import { Search } from "@/lib/icons.js";

import { Checkbox } from "@/components/input/Checkbox.js";
import { Gallery } from "@/components/navigation/gallery/Gallery.js";
import { SearchableGallery } from "@/components/navigation/SearchableGallery.js";

type FilterOption = {
  id: string;
  // the text you search in
  label: string;
  // what the row shows
  content: ReactNode;
};

type Props = {
  options: FilterOption[];
  // true: a search box above the list
  searchable: boolean;
  isChecked: (id: string) => boolean;
  onCheckedChange: (id: string, checked: boolean) => void;
  // draws a line above the option with this id
  dividerBeforeId?: string;
};

// the values of one filter, as a list of checkboxes
export function FilterOptions({
  options,
  searchable,
  isChecked,
  onCheckedChange,
  dividerBeforeId,
}: Props) {
  const renderRow = ({ id, content }: FilterOption) => {
    const checked = isChecked(id);
    return (
      <>
        {id === dividerBeforeId && <div data-slot="divider" />}
        <label data-slot="option">
          <Checkbox
            checked={checked}
            onChange={() => onCheckedChange(id, !checked)}
          />
          {content}
        </label>
      </>
    );
  };

  if (!searchable) {
    return (
      <Gallery
        items={options}
        getId={(option) => option.id}
        galleryItem={renderRow}
        className="option-list"
      />
    );
  }

  return (
    <SearchableGallery
      options={options}
      getLabel={(option) => option.label}
      getKey={(option) => option.id}
      galleryItem={renderRow}
      syncSearchOnCommit={false}
      onCommit={() => {}}
      textInputProps={{
        autoFocus: true,
        startIcon: <Search size={16} />,
        className: "input-box",
      }}
      className="option-list"
    />
  );
}
