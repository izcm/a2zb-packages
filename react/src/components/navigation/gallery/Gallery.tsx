import { ComponentProps, ReactNode, RefObject, useEffect, useRef } from "react";

import { useArrowNavigation } from "@/hooks/dom/use-arrow-navigation.js";
import { useLoadMore } from "@/hooks/dom/use-load-more.js";

// native <ul> attributes (className, role, aria-label, …) are spread onto the <ul>.
// with role="listbox", the items get role="option" and aria-selected.
// don't use it if the items have buttons or checkboxes in them, because
// screen readers may skip those
export type GalleryProps<T> = Omit<
  ComponentProps<"ul">,
  "ref" | "children" | "onSelect"
> & {
  // items and selection
  items: readonly T[];
  getId: (item: T) => string;
  selected?: T;
  onSelect?: (item: T) => void;
  onEnter?: (item: T) => void;
  // scrolls the selected item to the middle of the list, at first and each time
  // another item is selected. An item is also selected when it gets focus, so
  // the list moves on every arrow key too
  scrollToSelected?: boolean;

  // render
  galleryItem: (item: T, isSelected: boolean) => ReactNode;
  isDisabled?: (item: T) => boolean;

  // ref + pagination
  ref?: RefObject<HTMLUListElement | null>;
  onLoadMore?: () => void;
  isLoading?: boolean;
  hasMore?: boolean;
  direction?: "vertical" | "horizontal";
};

// unstyled by default — pass className="gallery" or "option-list" (from
// ./styles.css) for a standard look.
// scrolling is up to the consumer: pass a max height and overflow-y-auto
export function Gallery<T>({
  items,
  getId,
  galleryItem,
  selected,
  onSelect,
  onEnter,
  scrollToSelected,
  isDisabled,
  ref,
  onLoadMore,
  isLoading,
  hasMore,
  direction = "vertical",
  ...props
}: GalleryProps<T>) {
  const isListbox = props.role === "listbox";

  // the consumer's ref, or our own if they didn't pass one. useLoadMore and
  // scrollToSelected need it
  const ownRef = useRef<HTMLUListElement>(null);
  const ulRef = ref ?? ownRef;

  const selectedId = selected ? getId(selected) : undefined;
  const disabledIds = items.filter((item) => isDisabled?.(item)).map(getId);

  const { getItemProps } = useArrowNavigation({
    ids: items.map(getId),
    isDisabled: (id) => disabledIds.includes(id),
    direction,
    initialFocusedId: selectedId,
  });

  useLoadMore({
    ref: ulRef,
    count: items.length,
    onLoadMore,
    isLoading,
    hasMore,
  });

  useEffect(() => {
    if (!scrollToSelected || !selectedId) return;

    ulRef.current
      ?.querySelector(`[data-id="${CSS.escape(selectedId)}"]`)
      ?.scrollIntoView({
        block: "center",
        inline: "center",
        behavior: "smooth",
      });
  }, [scrollToSelected, selectedId, ulRef]);

  return (
    <ul {...props} ref={ulRef}>
      {items.map((item) => {
        const id = getId(item);
        const isSelected = id === selectedId;
        const disabled = isDisabled?.(item);

        const itemProps = getItemProps(id);

        return (
          <li
            key={id}
            {...itemProps}
            role={isListbox ? "option" : undefined}
            aria-selected={isListbox ? isSelected : undefined}
            data-id={id}
            data-selected={isSelected || undefined}
            aria-disabled={disabled}
            onFocus={() => {
              if (disabled) return;
              itemProps.onFocus();
              // also runs when a button inside the row gets focus
              if (!isSelected) onSelect?.(item);
            }}
            onKeyDown={(e) => {
              itemProps.onKeyDown(e);
              if (e.key === "Enter" && onEnter && !disabled) {
                e.preventDefault();
                onEnter(item);
              }
            }}
            onClick={disabled ? undefined : () => (onEnter ?? onSelect)?.(item)}
          >
            {galleryItem(item, isSelected)}
          </li>
        );
      })}
    </ul>
  );
}
