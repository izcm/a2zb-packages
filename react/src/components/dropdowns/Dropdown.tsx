import { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils/cn.js";
import { useControllableState } from "@/hooks/use-controllable-state.js";

import { Popover } from "../overlays/popover/Popover.js";

type Props = {
  // the button that opens the dropdown
  trigger: (open: boolean, onOpenChange: (open: boolean) => void) => ReactNode;

  // what the popover shows, eg. a SearchableGallery. `close` lets a button
  // inside (eg. Done) close the popover without the caller needing its own
  // open/close wiring.
  children: (close: () => void) => ReactNode;

  // omit `open` to let Dropdown manage its own open state internally.
  // `onOpenChange` is called either way.
  open?: boolean;
  onOpenChange?: (open: boolean) => void;

  popoverProps?: Pick<ComponentProps<typeof Popover>, "align" | "className">;
};

export function Dropdown({
  trigger,
  children,
  open: openProp,
  onOpenChange: onOpenChangeProp,
  popoverProps,
}: Props) {
  const [open, onOpenChange] = useControllableState(
    openProp,
    false,
    onOpenChangeProp,
  );

  return (
    <Popover
      open={open}
      onOpenChange={onOpenChange}
      align={popoverProps?.align}
      className={cn("w-max rounded shadow-panel", popoverProps?.className)}
      trigger={trigger(open, onOpenChange)}
    >
      {children(() => onOpenChange(false))}
    </Popover>
  );
}
