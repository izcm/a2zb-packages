import { ComponentProps, ReactNode, useRef, useState } from "react";

import { cn } from "@/lib/utils/cn.js";
import { useControllableState } from "@/hooks/use-controllable-state.js";
import { useSearch } from "@/hooks/use-search.js";

import { TextInput } from "../input/TextInput.js";
import { Gallery } from "../navigation/gallery/Gallery.js";
import { Popover, type PopoverProps } from "../overlays/popover/Popover.js";

type BaseProps<T> = {
  options: T[];
  // Defaults to String(option), which is exactly identity for T = string.
  getLabel?: (option: T) => string;
  getKey?: (option: T) => string;
  textInputProps: ComponentProps<typeof TextInput>;
  // Display only — no handlers. Click and Enter both commit via `onCommit`.
  galleryItem: (option: T, handleCommit: (option: T) => void) => ReactNode;
  onCommit: (option: T) => void;

  popoverProps: Partial<Omit<PopoverProps, "trigger" | "children">>;
};

// Shared shell: search input doubles as the dropdown's trigger, filtering
// `options` as you type. Selection UI/behavior is left to `renderLabel`/`onCommit`.
export function FocusDropdown<T = string>({
  options,
  getLabel = (option) => String(option),
  getKey = getLabel,
  galleryItem,
  onCommit,
  textInputProps,
  popoverProps,
}: BaseProps<T>) {
  const [open, onOpenChange] = useControllableState(
    popoverProps.open,
    false,
    popoverProps.onOpenChange,
  );

  const { search, setSearch, results } = useSearch(options, getLabel);

  // track which item is selected in dropdown
  const [highlighted, setHighlighted] = useState<T | undefined>(undefined);

  const { htmlInputProps, ...restTextInputProps } = textInputProps;

  const inputRef = useRef<HTMLInputElement>(null);

  const handleCommit = (option: T) => {
    // keep focus on the input across a commit — otherwise the item you just
    // picked (often the thing with focus, eg. via keyboard nav) disappears
    // when onCommit closes the list, and the browser is left to pick
    // wherever focus goes next.
    inputRef.current?.focus();
    onCommit(option);
    setSearch(getLabel(option));
  };

  return (
    <>
      <Popover
        open={open}
        onOpenChange={onOpenChange}
        align={popoverProps.align}
        className={cn("w-full rounded shadow-lg", popoverProps.className)}
        trigger={
          <TextInput
            {...restTextInputProps}
            value={search}
            htmlInputProps={{
              ref: inputRef,
              onChange: (e) => setSearch(e.currentTarget.value),

              onFocus: () => onOpenChange(true),

              "aria-haspopup": "listbox",
              "aria-expanded": open,

              className: "text-fg",
              ...htmlInputProps,
            }}
            className={cn("h-10 w-full", restTextInputProps.className)}
          />
        }
      >
        <Gallery
          items={results}
          getId={getKey}
          selected={highlighted}
          onSelect={setHighlighted}
          onEnter={handleCommit}
          galleryItem={(option) => galleryItem(option, handleCommit)}
          role="listbox"
          className="option-list max-h-[240px] overflow-y-auto"
        />
      </Popover>
    </>
  );
}
