import type { ReactNode } from "react";

import { useFitToViewport } from "@/hooks/dom/use-fit-to-viewport.js";
import { Info } from "@/lib/icons.js";
import { cn } from "@/lib/utils/cn.js";

export type InfoTooltipProps = {
  /** What screen readers call the icon, eg "More info". */
  label: string;
  /** The text inside the tooltip. */
  children: ReactNode;
};

// an info icon that shows its text on hover or press (tap focuses the
// button, which is enough — no open state needed)
export function InfoTooltip({ label, children }: InfoTooltipProps) {
  // measured on hover / focus, right before it shows — invisible still has
  // layout, so the tooltip's size is real at that point.
  const { anchorRef, contentRef, placement, shiftX, fit } = useFitToViewport<
    HTMLSpanElement,
    HTMLSpanElement
  >();

  return (
    <span
      ref={anchorRef}
      className="group relative inline-flex"
      onPointerEnter={fit}
      onFocus={fit}
    >
      <button
        type="button"
        className="text-subtle outline-none hover:text-fg focus:text-fg"
        aria-label={label}
      >
        <Info size={14} />
      </button>
      <span
        ref={contentRef}
        role="tooltip"
        style={{ marginLeft: shiftX }}
        className={cn(
          `pointer-events-none absolute left-0 z-10 w-56
          invisible rounded border border-faint bg-raised p-2 text-xs
          font-normal text-fg opacity-0 shadow-lg transition-opacity
          group-hover:visible group-hover:opacity-100
          group-focus-within:visible group-focus-within:opacity-100`,
          placement === "top" ? "bottom-full mb-1" : "top-full mt-1",
        )}
      >
        {children}
      </span>
    </span>
  );
}
