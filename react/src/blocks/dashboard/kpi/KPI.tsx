import type { ComponentProps, ReactNode } from "react";

import type { Tone } from "../tones.js";

// native <div> attributes (id, data-testid, …) are spread onto the <div>
export type KPIProps = Omit<ComponentProps<"div">, "children"> & {
  label: ReactNode;
  // undefined usually means "zero matches" (e.g. countFieldValues only sets
  // keys that occurred at least once), so it shows `fallback` instead
  value: ReactNode;
  fallback?: ReactNode;
  tone?: Tone;
  // false when a filter excludes this KPI: it shows "–" and its tone is empty
  relevant?: boolean;
};

// unstyled by default — pass className="kpi" (from @a2zb/styles) for the standard look
export function KPI({
  label,
  value,
  fallback = "0",
  tone,
  relevant = true,
  ...props
}: KPIProps) {
  return (
    <div
      {...props}
      data-relevant={relevant}
      data-tone={relevant ? tone : "empty"}
    >
      <div data-slot="label">{label}</div>
      <div data-slot="value">{relevant ? (value ?? fallback) : "–"}</div>
    </div>
  );
}
