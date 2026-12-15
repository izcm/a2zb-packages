import type { ComponentProps } from "react";

import { cn } from "@/lib/utils/cn.js";

// the box around one part of a dashboard, eg a table or a chart
// native <section> attributes (aria-labelledby, data-testid, …) are passed on
export function Panel({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      {...props}
      className={cn(
        "flex flex-col gap-1 border border-extra-faint rounded bg-raised p-2",
        className,
      )}
    />
  );
}
