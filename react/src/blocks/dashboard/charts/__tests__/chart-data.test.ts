import { describe, expect, it } from "vitest";

import { getChartData } from "../chart-data.js";
import type { Series } from "../types.js";

type Row = { month: string; sent: number; failed: number };

const rows: Row[] = [
  { month: "jan", sent: 3, failed: 1 },
  { month: "feb", sent: 5, failed: 2 },
];

const series: Series<Row>[] = [
  { key: "sent", label: "Sent", color: "safe" },
  { key: "failed", label: "Failed", color: "critical" },
];

const base = { rows, filteredRows: rows, series, dataKey: "month" as const };

describe("getChartData", () => {
  describe("relevantSeries", () => {
    it("has all series when none are selected", () => {
      expect(getChartData(base).relevantSeries).toEqual(series);
    });

    it("has only the selected series", () => {
      const { relevantSeries } = getChartData({
        ...base,
        selectedSeriesKeys: ["failed"],
      });

      expect(relevantSeries.map((s) => s.key)).toEqual(["failed"]);
    });
  });

  describe("isCategoryRelevant", () => {
    it("is true for all categories when none are selected", () => {
      const { isCategoryRelevant } = getChartData(base);

      expect(isCategoryRelevant("jan")).toBe(true);
      expect(isCategoryRelevant("feb")).toBe(true);
    });

    it("is true only for the selected categories", () => {
      const { isCategoryRelevant } = getChartData({
        ...base,
        selectedCategories: ["jan"],
      });

      expect(isCategoryRelevant("jan")).toBe(true);
      expect(isCategoryRelevant("feb")).toBe(false);
    });
  });

  describe("chartData", () => {
    it("uses the filtered row when there is one", () => {
      const filtered = { month: "jan", sent: 1, failed: 0 };
      const { chartData } = getChartData({ ...base, filteredRows: [filtered] });

      expect(chartData[0]).toEqual(filtered);
    });

    it("keeps a row that is filtered out, with 0 for every series", () => {
      const { chartData } = getChartData({ ...base, filteredRows: [] });

      expect(chartData).toEqual([
        { month: "jan", sent: 0, failed: 0 },
        { month: "feb", sent: 0, failed: 0 },
      ]);
    });
  });
});
