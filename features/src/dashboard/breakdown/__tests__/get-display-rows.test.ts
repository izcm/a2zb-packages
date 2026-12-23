import { describe, it, expect } from "vitest";

import { getDisplayRows } from "../get-display-rows.js";
import { cityBreakdown, onlyTea } from "./_data.js";

describe("getDisplayRows", () => {
  const ids = (rows: { id: string }[]) => rows.map((row) => row.id);

  describe("the `Others` label", () => {
    const partialOthersLabel = (label: string, selectedCount: number) =>
      `${label} (${selectedCount} selected)`;

    const othersLabel = (selected: string[]) =>
      getDisplayRows(cityBreakdown(selected), { partialOthersLabel }).find(
        (row) => row.id === "others",
      )?.label;

    it("uses `partialOthersLabel` when only some of `otherIds` are selected", () => {
      expect(othersLabel(["moss"])).toBe("Others (1 selected)");
    });

    it.each([
      { amount: "none", selected: [] },
      { amount: "all", selected: ["hamar", "moss", "trondheim"] },
    ])(
      "keeps `label` when $amount of `otherIds` are selected",
      ({ selected }) => {
        expect(othersLabel(selected)).toBe("Others");
      },
    );
  });

  describe("the order", () => {
    // Stavanger is third in `allRows`, but has the most in `filteredRows`
    const base = cityBreakdown([]);
    const breakdown = {
      ...base,
      filteredRows: base.filteredRows.map((row) =>
        row.id === "stavanger" ? { ...row, total: 10 } : row,
      ),
    };

    it("keeps the order of `allRows` when `rankBy` is not passed", () => {
      expect(ids(getDisplayRows(breakdown))).toEqual([
        "oslo",
        "bergen",
        "stavanger",
        "others",
      ]);
    });

    it("sorts rows by `rankBy`, largest first, with `others` last", () => {
      // others has 4, more than oslo and bergen, but stays last
      const rows = getDisplayRows(breakdown, {
        rankBy: (stats) => stats.total,
      });
      expect(ids(rows)).toEqual(["stavanger", "oslo", "bergen", "others"]);
    });
  });

  describe("`stats`", () => {
    it("is the matching filtered row without `id` and `label`", () => {
      // tea only: each top city has 1, others has hamar's 2
      const rows = getDisplayRows(cityBreakdown([], [onlyTea]));
      expect(rows.map((row) => row.stats)).toEqual([
        { total: 1 },
        { total: 1 },
        { total: 1 },
        { total: 2 },
      ]);
    });

    it("is `undefined` when no filtered row has that id", () => {
      const base = cityBreakdown([]);
      const rows = getDisplayRows({
        ...base,
        filteredRows: base.filteredRows.filter((row) => row.id !== "oslo"),
      });
      expect(rows[0]).toEqual({ id: "oslo", label: "Oslo", stats: undefined });
    });
  });
});
