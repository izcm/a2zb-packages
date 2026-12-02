import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import { DateRangePicker } from "../DateRangePicker.js";

afterEach(() => {
  cleanup();
});

const RANGE = { from: "2026-12-01", to: "2027-01-12" };

// days of the shown month (December 2026); outside days are excluded so
// "5" is never ambiguous with a day from the previous/next month
function clickDay(day: number) {
  const button = screen
    .getAllByRole("button", {
      name: new RegExp(`December ${day}(st|nd|rd|th)?,? 2026`),
    })
    .at(0);
  if (!button) throw new Error(`day ${day} not found`);
  fireEvent.click(button);
}

function openPicker() {
  fireEvent.click(screen.getByRole("button", { name: /01\.12\.2026/ }));
}

describe("DateRangePicker", () => {
  it("shows the range, or 'From' when there's no end", () => {
    const { rerender } = render(
      <DateRangePicker value={RANGE} onChange={() => {}} />,
    );
    expect(screen.getByText("01.12.2026 – 12.01.2027")).toBeTruthy();

    rerender(
      <DateRangePicker
        value={{ from: "2026-12-01", to: null }}
        onChange={() => {}}
      />,
    );
    expect(screen.getByText("From 01.12.2026")).toBeTruthy();
  });

  it("commits after picking a start and an end, then closes", () => {
    const onChange = vi.fn();
    render(<DateRangePicker value={RANGE} onChange={onChange} />);

    openPicker();
    clickDay(5);
    expect(onChange).not.toHaveBeenCalled();

    clickDay(20);
    expect(onChange).toHaveBeenCalledWith({
      from: "2026-12-05",
      to: "2026-12-20",
    });
    expect(screen.queryByText("Pick a start date")).toBeNull();
  });

  it("restarts the range when the second click is before the start", () => {
    const onChange = vi.fn();
    render(<DateRangePicker value={RANGE} onChange={onChange} />);

    openPicker();
    clickDay(20);
    clickDay(5);
    expect(onChange).not.toHaveBeenCalled();

    clickDay(10);
    expect(onChange).toHaveBeenCalledWith({
      from: "2026-12-05",
      to: "2026-12-10",
    });
  });

  it("exposes its purpose and open state to assistive tech", () => {
    render(<DateRangePicker value={RANGE} onChange={() => {}} />);
    const trigger = screen.getByRole("button", {
      name: "Date range: 01.12.2026 – 12.01.2027",
    });
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(
      screen.getByRole("dialog", { name: "Choose date range" }),
    ).toBeTruthy();
  });

  it("'No end' commits the start with no end", () => {
    const onChange = vi.fn();
    render(<DateRangePicker value={RANGE} onChange={onChange} allowOpenEnd />);

    openPicker();
    clickDay(5);
    fireEvent.click(screen.getByRole("button", { name: "No end" }));
    expect(onChange).toHaveBeenCalledWith({ from: "2026-12-05", to: null });
  });
});
