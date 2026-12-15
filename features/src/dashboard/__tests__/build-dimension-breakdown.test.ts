import { describe, it, expect } from "vitest";

import { cityBreakdown } from "./data.js";

describe("buildDimensionBreakdown — selected rows", () => {
  it("counts a selected Others as one row", () => {
    const breakdown = cityBreakdown(["hamar", "moss", "bodo"]);

    expect(breakdown.tableSelectedIds).toEqual(["others"]);
    expect(breakdown.otherSelectedCount).toBe(3);
  });

  it("selects Others when only some ids inside it are selected", () => {
    const breakdown = cityBreakdown(["oslo", "hamar"]);

    expect(breakdown.tableSelectedIds).toEqual(["oslo", "others"]);
    expect(breakdown.otherSelectedCount).toBe(1);
  });
});
