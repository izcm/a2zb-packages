import { cn } from "@/lib/utils/cn.js";

// when active, the dot pulses in the text color around it, eg. text-safe
export const PulseDot = ({ active }: { active: boolean }) => (
  <span className="relative inline-flex h-2 w-2">
    {active && (
      <span className="absolute inline-flex h-full w-full rounded-full bg-current opacity-75 animate-ping" />
    )}
    <span
      className={cn(
        "relative inline-flex h-2 w-2 rounded-full",
        active ? "bg-current" : "bg-muted",
      )}
    />
  </span>
);
