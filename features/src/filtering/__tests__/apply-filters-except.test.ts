import { describe, it, expect } from "vitest";

import { applyFiltersExcept } from "../apply-filters-except.js";
import { filters, items } from "./_data.js";

describe("applyFiltersExcept", () => {
  it("applies every filter except the given one", () => {
    expect(applyFiltersExcept(items, filters, "city")).toEqual([
      { city: "oslo", color: "red" },
      { city: "bergen", color: "red" },
    ]);
  });
});
