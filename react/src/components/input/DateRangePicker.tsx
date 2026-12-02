import { useState } from "react";
import { DayPicker } from "react-day-picker";
import { CalendarDays } from "lucide-react";

import { cn } from "@/lib/utils/cn.js";
import { ClickPopover } from "../overlays/ClickPopover.js";

/** "YYYY-MM-DD" (same format as <input type="date">); to: null = no end */
export type DateRangeValue = { from: string; to: string | null };

type DateRangePickerProps = {
  value: DateRangeValue;
  onChange: (value: DateRangeValue) => void;
  /** adds a "No end" action that sets `to` to null */
  allowOpenEnd?: boolean;
  align?: "left" | "right";
  className?: string;
};

// local midnight, so a day never shifts across timezones
const toDate = (iso: string) => new Date(`${iso}T00:00`);

const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// "2026-12-01" → "01.12.2026"
const formatDay = (iso: string) => iso.split("-").reverse().join(".");

/**
 * Date range input: a trigger showing the range, opening a calendar where
 * the first click picks a new start and the second the end. Nothing is
 * committed until the range is complete (or "No end" is chosen).
 */
export function DateRangePicker({
  value,
  onChange,
  allowOpenEnd = false,
  align = "left",
  className,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  // set by the first click (new start), waiting for the second (end);
  // null = not mid-pick.
  const [pendingFrom, setPendingFrom] = useState<string | null>(null);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) setPendingFrom(null);
  }

  function commit(next: DateRangeValue) {
    onChange(next);
    handleOpenChange(false);
  }

  function handleDayClick(day: Date) {
    const iso = toIso(day);
    // no start yet, or clicked before the start → (re)start the range
    if (pendingFrom === null || iso < pendingFrom) {
      setPendingFrom(iso);
      return;
    }
    commit({ from: pendingFrom, to: iso });
  }

  const shownFrom = pendingFrom ?? value.from;
  const shownTo = pendingFrom === null ? value.to : null;

  const label = value.to
    ? `${formatDay(value.from)} – ${formatDay(value.to)}`
    : `From ${formatDay(value.from)}`;

  return (
    <ClickPopover
      open={open}
      onOpenChange={handleOpenChange}
      align={align}
      contentClassName="rounded-lg p-3 shadow-lg"
      trigger={
        <button
          type="button"
          aria-label={`Date range: ${label}`}
          aria-haspopup="dialog"
          aria-expanded={open}
          className={cn(
            "inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-faint bg-ground px-3 py-1.5 text-sm transition-colors hover:border-accent/40",
            className,
          )}
        >
          <CalendarDays size={14} className="text-accent" aria-hidden="true" />
          {label}
        </button>
      }
    >
      <div role="dialog" aria-label="Choose date range">
        <DayPicker
          mode="range"
          weekStartsOn={1}
          showOutsideDays
          defaultMonth={toDate(value.from)}
          selected={{
            from: toDate(shownFrom),
            to: shownTo ? toDate(shownTo) : undefined,
          }}
          onDayClick={handleDayClick}
          classNames={{
            months: "relative",
            month_caption: "flex h-8 items-center px-1 text-sm font-medium",
            nav: "absolute right-0 top-0 flex gap-1",
            button_previous:
              "inline-flex size-8 items-center justify-center rounded-md text-subtle hover:bg-accent/10 hover:text-accent",
            button_next:
              "inline-flex size-8 items-center justify-center rounded-md text-subtle hover:bg-accent/10 hover:text-accent",
            chevron: "size-4 fill-current",
            month_grid: "border-collapse",
            weekday: "size-9 text-xs font-normal text-subtle",
            day: "p-0 text-center",
            day_button:
              "size-9 cursor-pointer rounded-md text-sm hover:bg-accent/10",
            today: "font-semibold text-accent",
            outside: "text-faint",
            selected:
              "[&>button]:bg-accent [&>button]:text-ground [&>button]:hover:bg-accent",
            range_start: "rounded-l-md bg-accent/15",
            range_end: "rounded-r-md bg-accent/15",
            range_middle:
              "bg-accent/15 [&>button]:bg-transparent! [&>button]:text-fg!",
          }}
        />

        <div className="mt-2 flex items-center justify-between gap-3 border-t border-faint pt-2 text-xs">
          <span className="text-subtle">
            {pendingFrom ? "Pick an end date" : "Pick a start date"}
          </span>
          {allowOpenEnd && (
            <button
              type="button"
              className="rounded-md px-2 py-1 text-accent hover:bg-accent/10"
              onClick={() =>
                commit({ from: pendingFrom ?? value.from, to: null })
              }
            >
              No end
            </button>
          )}
        </div>
      </div>
    </ClickPopover>
  );
}
