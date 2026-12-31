import type { ComponentProps } from "react";

import { useArrowNavigation } from "@/hooks/dom/use-arrow-navigation.js";

import type { Series } from "../types.js";
import { LegendItem } from "./LegendItem.js";

/** Native `<div>` attributes (className, id, …) are spread onto the `<div>`. */
type Props<T> = Omit<
  ComponentProps<"div">,
  "children" | "onClick" | "role" | "aria-label"
> & {
  /** What screen readers call the group, eg "Filter by status". */
  "aria-label": string;
  series: Series<T>[];
  /** Keys of the selected series, empty when nothing is selected. */
  selectedKeys: string[];
  /** Gets the key of the clicked series. */
  onClick?: (key: string) => void;
  /** Class for each button. `className` is for the row around them. */
  itemClassName?: string;
};

/**
 * One button per series, in a row or a column. One Tab stop, arrow keys move between them.
 *
 * Custom instead of recharts' `<Legend>` so each item is a filter toggle: click
 * a status to toggle it in/out of the active status filter, narrowing the
 * chart/list down to matching rows.
 *
 * Unstyled by default. Pass `itemClassName="btn chart-legend-item"` for the
 * standard look ("btn" from `@a2zb/styles`, "chart-legend-item" from `./styles.css`).
 */
export function Legend<T>({
  series,
  selectedKeys,
  onClick,
  itemClassName,
  ...props
}: Props<T>) {
  const { getItemProps } = useArrowNavigation({
    ids: series.map((serie) => serie.key),
  });

  return (
    <div {...props} role="toolbar">
      {series.map((serie) => (
        <LegendItem
          key={serie.key}
          {...getItemProps(serie.key)}
          className={itemClassName}
          serie={serie}
          selectedKeys={selectedKeys}
          onClick={onClick}
        />
      ))}
    </div>
  );
}
