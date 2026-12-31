import type { ComponentProps, CSSProperties } from "react";

import type { Series } from "../types.js";

/** Native `<button>` attributes (className, tabIndex, …) are spread onto the `<button>`. */
type Props<T> = Omit<ComponentProps<"button">, "children" | "onClick"> & {
  serie: Series<T>;
  /** Keys of the selected series, empty when nothing is selected. */
  selectedKeys: string[];
  /** Gets the key of the clicked series. */
  onClick?: (key: string) => void;
};

/** One button in the `Legend`. */
export function LegendItem<T>({
  serie,
  selectedKeys,
  onClick,
  style,
  ...props
}: Props<T>) {
  const isSelected = selectedKeys.includes(serie.key);
  const isDimmed = selectedKeys.length > 0 && !isSelected;

  // the dot and the css share this color
  const seriesColor = { "--series-color": `var(--${serie.color})` };

  return (
    <button
      {...props}
      type="button"
      aria-pressed={isSelected}
      data-dimmed={isDimmed || undefined}
      onClick={() => onClick?.(serie.key)}
      style={{ ...style, ...seriesColor } as CSSProperties}
    >
      {/* an svg, so it shows without any css: it tells which bar is which */}
      <svg
        data-slot="dot"
        width="12"
        height="12"
        viewBox="0 0 12 12"
        aria-hidden
      >
        <circle cx="6" cy="6" r="6" fill="var(--series-color)" />
      </svg>
      {serie.label}
    </button>
  );
}
