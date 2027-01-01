import type { ComponentProps } from "react";

import { useArrowNavigation } from "@/hooks/dom/use-arrow-navigation.js";

type TabsProps = Omit<
  ComponentProps<"div">,
  "onSelect" | "children" | "role"
> & {
  tabs: readonly string[];
  selected: string | undefined;
  onSelect: (tab: string) => void;
  isDisabled?: (tab: string) => boolean;
};

// unstyled by default — pass className="tabs" (from ./styles.css) for the standard look
export function Tabs({
  tabs,
  selected,
  onSelect,
  isDisabled,
  ...props
}: TabsProps) {
  const { getItemProps } = useArrowNavigation({
    ids: tabs,
    isDisabled,
    direction: "horizontal",
    initialFocusedId: selected,
  });

  return (
    <div {...props} role="tablist">
      {tabs.map((tab) => {
        const itemProps = getItemProps(tab);
        const select = () => {
          if (tab !== selected) onSelect(tab);
        };

        return (
          <button
            key={tab}
            {...itemProps}
            type="button"
            role="tab"
            aria-selected={tab === selected}
            disabled={isDisabled?.(tab)}
            onFocus={() => {
              itemProps.onFocus();
              select();
            }}
            // Safari doesn't focus a button on click, so onFocus is not enough
            onClick={select}
          >
            {tab}
          </button>
        );
      })}
    </div>
  );
}
