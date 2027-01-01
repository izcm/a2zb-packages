import { ComponentProps, ReactNode, useState } from "react";

import { cn } from "@/lib/utils/cn.js";
import { useSearch } from "@/hooks/use-search.js";

import { TextInput } from "../input/TextInput.js";
import { Gallery } from "./gallery/Gallery.js";

type Props<T> = {
  options: T[];

  getLabel?: (option: T) => string;
  getKey?: (option: T) => string;

  searchable?: boolean;
  // after picking an item, fill the search box with its label — makes sense
  // for single-select (confirms the pick) but not multi-select (you're
  // often picking more than one, so the box shouldn't snap to the last one).
  syncSearchOnCommit?: boolean;

  galleryItem: (option: T, handleCommit: (option: T) => void) => ReactNode;

  onCommit: (option: T) => void;

  // fully excludes an option from interaction — no click, no Enter, no Tab
  // focus, no arrow-key nav (Gallery handles this once given the
  // option). For "looks disabled but still reachable," don't use this —
  // just style it yourself in `galleryItem` instead.
  isDisabled?: (option: T) => boolean;

  textInputProps?: ComponentProps<typeof TextInput>;
  // goes on the list, eg. "option-list". The search box has its own, in textInputProps
  className?: string;
};

// a search box + filtered list. Put it inside a popover, eg. as the children
// of Dropdown, or anywhere else.
export function SearchableGallery<T = string>({
  options,
  getLabel = (option) => String(option),
  getKey = getLabel,
  searchable = false,
  syncSearchOnCommit = true,
  galleryItem,
  onCommit,
  isDisabled,
  textInputProps,
  className,
}: Props<T>) {
  const { search, setSearch, results } = useSearch(options, getLabel);

  // track which item is selected in dropdown
  const [highlighted, setHighlighted] = useState<T | undefined>(undefined);

  const handleCommit = (option: T) => {
    onCommit(option);
    if (syncSearchOnCommit) setSearch(getLabel(option));
  };

  const { htmlInputProps, ...restTextInputProps } = textInputProps ?? {};

  return (
    <>
      {searchable && (
        <TextInput
          {...restTextInputProps}
          value={search}
          htmlInputProps={{
            onChange: (e) => setSearch(e.currentTarget.value),
            className: "text-fg",
            ...htmlInputProps,
          }}
          className={cn("h-10 w-full", restTextInputProps.className)}
        />
      )}

      <Gallery
        items={searchable ? results : options}
        getId={getKey}
        selected={highlighted}
        onSelect={setHighlighted}
        onEnter={handleCommit}
        isDisabled={isDisabled}
        galleryItem={(option) => galleryItem(option, handleCommit)}
        role="listbox"
        className={className}
      />
    </>
  );
}
