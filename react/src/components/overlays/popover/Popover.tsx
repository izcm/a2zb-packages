import { useLayoutEffect } from "react";

import { cn } from "@/lib/utils/cn.js";
import { useClickOutside } from "@/hooks/dom/use-click-outside.js";
import { useFitToViewport } from "@/hooks/dom/use-fit-to-viewport.js";

export type PopoverProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: "left" | "right";
  /** Overrides the dropdown's default anchored positioning (e.g. to center it as a wide sheet). */
  className?: string;
  /** Controlled open state — omit to let Popover manage it internally. */
};

export function Popover({
  trigger,
  children,
  align = "left",
  className,
  open,
  onOpenChange,
}: PopoverProps) {
  const { anchorRef, contentRef, placement, shiftX, fit } = useFitToViewport<
    HTMLDivElement,
    HTMLDivElement
  >(align);

  // before paint, so there's no visible flash of the wrong placement
  useLayoutEffect(() => {
    if (open) fit();
  }, [open, fit]);

  useClickOutside(anchorRef, () => onOpenChange(false), open);

  return (
    <div ref={anchorRef} className="relative">
      {trigger}

      {open && (
        <div
          data-slot="popover"
          ref={contentRef}
          className={cn(
            "absolute z-50",
            placement === "top" ? "bottom-full mb-1" : "top-full mt-1",
            align === "right" ? "right-0" : "left-0",
            className,
          )}
          // margin, not transform — popover-in animates transform
          style={{ marginLeft: shiftX }}
        >
          {children}
        </div>
      )}
    </div>
  );
}
