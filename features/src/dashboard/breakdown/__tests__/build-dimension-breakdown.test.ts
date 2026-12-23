import { describe, it, expect, vi } from "vitest";

import type { Filter } from "../../../filtering/index.js";
import { buildDimensionBreakdown } from "../build-dimension-breakdown.js";
import {
  aggregateByCity,
  onlyTea,
  type Order,
  orders,
  selectCities,
} from "./_data.js";

describe("buildDimensionBreakdown", () => {
  const makeAggregate = () =>
    vi.fn(() => ({
      rows: [
        { id: "bergen" },
        { id: "oslo" },
        { id: "trondheim" },
        { id: "others" },
      ],
      otherIds: ["moss", "stavanger"],
    }));

  // real data from data.ts
  const breakdown = (filters: Filter<Order>[] = []) =>
    buildDimensionBreakdown(orders, filters, "city", aggregateByCity, 3);

  // `makeAggregate` decides the rows: moss and stavanger are inside `Others`
  const mockBreakdown = (
    filters: Filter<Order>[] = [],
    aggregate = makeAggregate(),
  ) => buildDimensionBreakdown([], filters, "city", aggregate, 3);

  it("returns `otherIds` exactly as `aggregate` returns them", () => {
    expect(mockBreakdown().otherIds).toEqual(["moss", "stavanger"]);
  });

  it("passes `limit` and `topIds` to `aggregate`", () => {
    const aggregate = makeAggregate();
    mockBreakdown([], aggregate);
    // the arguments to the second time aggregate was called
    expect(aggregate).toHaveBeenNthCalledWith(2, [], 3, [
      "bergen",
      "oslo",
      "trondheim",
    ]);
  });

  describe("`filteredRows`", () => {
    it("is narrowed by filters whose id isn't `filterId`", () => {
      // we need to pass a filter that does not have id same as `filterId`
      const { allRows, filteredRows } = breakdown([onlyTea]);

      // same rows as `allRows`
      expect(filteredRows.map((row) => row.id)).toEqual(
        allRows.map((row) => row.id),
      );
      // tea only: each top city has 1, `others` has hamar's 2
      expect(filteredRows.map((row) => row.total)).toEqual([1, 1, 1, 2]);
    });

    it("is not affected by the filter with `filterId`", () => {
      const { filteredRows, allRows } = breakdown(selectCities(["oslo"]));

      expect(allRows).toHaveLength(4);
      expect(filteredRows).toEqual(allRows);
    });
  });

  describe("`allRows`", () => {
    it.each([
      {
        label: "the filter whose id is `filterId`",
        filters: selectCities(["moss"]),
      },
      { label: "a filter whose id isn't `filterId`", filters: [onlyTea] },
    ])("is not affected by $label", ({ filters }) => {
      expect(breakdown(filters).allRows).toEqual(breakdown().allRows);
    });
  });

  describe("`otherSelectedCount`", () => {
    it.each([
      { amount: "none", selected: [], expected: 0 },
      { amount: "some", selected: ["oslo", "moss"], expected: 1 },
      { amount: "all", selected: ["moss", "stavanger"], expected: 2 },
    ])(
      "is set to $expected when $amount of the `otherIds` are selected",
      ({ selected, expected }) => {
        const { otherSelectedCount } = mockBreakdown(selectCities(selected));
        expect(otherSelectedCount).toBe(expected);
      },
    );
  });

  describe("`selectedRowIds`", () => {
    it("is the selected ids when none of them are in `otherIds`", () => {
      const { selectedRowIds } = mockBreakdown(
        selectCities(["oslo", "bergen"]),
      );
      expect(selectedRowIds).toEqual(["oslo", "bergen"]);
    });

    it('has `"others"` in place of the selected ids that are in `otherIds`', () => {
      const { selectedRowIds } = mockBreakdown(selectCities(["oslo", "moss"]));
      expect(selectedRowIds).toEqual(["oslo", "others"]);
    });
  });
});
