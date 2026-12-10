import type { ReactNode } from "react";

import { Play } from "@/lib/icons.js";

export function PlayOverlay({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      {children}
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div className="grid w-1/6 aspect-square place-items-center rounded-full bg-ground/60 text-fg">
          <Play className="w-1/2 h-auto fill-fg-tinted/80" strokeWidth={1.5} />
        </div>
      </div>
    </div>
  );
}
