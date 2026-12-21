import { describe, it, expect } from "vitest";

import { buildDimensionBreakdown } from "../build-dimension-breakdown.js";
import { onlyTea, selectCities } from "./data.js";

describe("buildDimensionBreakdown", () => {
  it("returns `otherIds` exactly as `aggregate` returns them", () => {
    const aggregate = () => ({ rows: [], otherIds: ["moss", "stavanger"] });
    const result = buildDimensionBreakdown([], [], "city", aggregate, 4);
    expect(result.otherIds).toEqual(["moss", "stavanger"]);
  });

  it("passes `limit` and `topIds` to `aggregate`");

  describe("`filteredRows`", () => {
    it("is narrowed by filters whose id isn't `filterId`");
    it("is not affected by the filter with `filterId`");
  });

  describe("`allRows`", () => {
    it.each([
      {
        label: "the filter whose id is `filterId`",
        filters: selectCities(["moss"]),
      },
      { label: "a filter whose id isn't `filterId`", filters: [onlyTea] },
    ])("is not affected by $label", () => {});
  });

  describe("`otherSelectedCount`", () => {
    it.each([
      { amount: "none", selected: [], expected: 0 },
      { amount: "some", selected: ["oslo", "moss"], expected: 1 },
      { amount: "all", selected: ["moss", "stavanger"], expected: 2 },
    ])(
      "is set to $expected when $amount of the `otherIds` are selected",
      ({ selected, expected }) => {
        const aggregate = () => ({ rows: [], otherIds: ["moss", "stavanger"] });
        const filters = [
          {
            id: "city",
            predicates: selected.map((id) => ({ id, predicate: () => true })),
          },
        ];

        const result = buildDimensionBreakdown(
          [],
          filters,
          "city",
          aggregate,
          4,
        );

        expect(result.otherSelectedCount).toBe(expected);
      },
    );
  });

  describe("`selectedRowIds`", () => {
    it("is the selected ids when none of them are in `otherIds`");
    it('has `"others"` in place of the selected ids that are in `otherIds`');
  });
});
