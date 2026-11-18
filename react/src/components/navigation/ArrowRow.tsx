import type { ComponentProps, ReactNode } from "react";
import { useEffect, useRef } from "react";

type ArrowRowProps = {
  isSelected: boolean;
  isDisabled?: boolean;
  onSelect: () => void;
  onEnter?: () => void;
  children: ReactNode;
  className?: string;
  focusOnMount?: boolean;
  htmlLiElementProps?: ComponentProps<"li"> & {
    [key: `data-${string}`]: string;
  };
};

export function ArrowRow({
  isSelected,
  isDisabled,
  onSelect,
  onEnter,
  children,
  className,
  htmlLiElementProps,
  focusOnMount = false,
}: ArrowRowProps) {
  const ref = useRef<HTMLLIElement>(null);
  const wasSelected = useRef(isSelected); // li.focus() scrolls to element, guard when we don't want that

  useEffect(() => {
    const li = ref.current;
    if (!li) return;

    li.querySelectorAll<HTMLElement>(
      "a, button, input, select, textarea, [tabindex]",
    ).forEach((el) => {
      el.tabIndex = isSelected ? 0 : -1;
    });

    // if the row is selected
    // AND
    // either:
    //  1. `focusOnMount` is true
    //  2. the selection moved here from another row (`wasSelected` is false)
    if (isSelected && (focusOnMount || !wasSelected.current)) {
      li.focus();
    }
    wasSelected.current = isSelected;
  }, [isSelected, focusOnMount]);

  return (
    <li
      {...htmlLiElementProps}
      ref={ref}
      aria-disabled={isDisabled}
      tabIndex={!isDisabled && isSelected ? 0 : -1}
      onClick={isDisabled ? undefined : (onEnter ?? onSelect)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && onEnter && !isDisabled) {
          e.preventDefault();
          onEnter();
        }
      }}
      className={className}
    >
      {children}
    </li>
  );
}
