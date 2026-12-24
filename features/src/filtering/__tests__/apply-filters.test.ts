import { describe, it, expect } from "vitest";

import { applyFilters } from "../apply-filters.js";
import { filters, items } from "./_data.js";

describe("applyFilters", () => {
  it("only keeps items that pass both filters", () => {
    // city is oslo or bergen, and color is red
    expect(applyFilters(items, filters)).toEqual([
      { city: "oslo", color: "red" },
      { city: "bergen", color: "red" },
    ]);
  });

  it("keeps every item when there are no filters", () => {
    expect(applyFilters(items, [])).toEqual(items);
  });

  it("skips a filter with no predicates", () => {
    // an empty city filter, and color is red
    const result = applyFilters(items, [
      { id: "city", predicates: [] },
      ...filters.filter((filter) => filter.id === "color"),
    ]);
    expect(result).toEqual([
      { city: "oslo", color: "red" },
      { city: "bergen", color: "red" },
    ]);
  });
});
