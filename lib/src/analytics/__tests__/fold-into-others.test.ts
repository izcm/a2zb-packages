import { beforeEach, describe, expect, it } from "vitest";
import { aggregateBy } from "../aggregate.js";
import { sumQuantityByCity, testData } from "./data.js";
import { foldIntoOthers, FoldIntoOthersOptions } from "../fold-into-others.js";

describe("foldIntoOthers", () => {
  let aggregatedData: { id: string; city: string; quantity: number }[];

  beforeEach(() => {
    aggregatedData = aggregateBy(testData, sumQuantityByCity).map((r) => ({
      ...r,
      id: r.city, // id is obligatory for folding
    }));
  });

  const foldByQuantity: FoldIntoOthersOptions<
    { id: string; city: string; quantity: number },
    "quantity"
  > = {
    limit: 3,
    rankBy: "quantity",
    fieldsToSum: ["quantity"],
    othersFields: (c) => ({ city: `Others ${c}` }),
  };

  describe("without `topIds`", () => {
    it("keeps the top `limit` rows by `rankBy`, highest first", () => {
      const { rows } = foldIntoOthers(aggregatedData, foldByQuantity);
      expect(rows.map((row) => row.id)).toEqual([
        "Bergen",
        "Oslo",
        "Trondheim",
      ]);
    });

    it("does not reorder the input rows", () => {
      foldIntoOthers(aggregatedData, foldByQuantity);
      expect(aggregatedData.map((row) => row.id)).toEqual([
        "Oslo",
        "Bergen",
        "Trondheim",
      ]);
    });

    it("returns [] for empty rows", () => {
      const { rows } = foldIntoOthers([], foldByQuantity);
      expect(rows).toEqual([]);
    });

    // 3 cities: limit 2 leaves 1 row in rest, limit 3 leaves 0
    it.each([
      { rest: "1 row", limit: 2 },
      { rest: "0 rows", limit: 3 },
    ])("unfolds rest when it has $rest", ({ limit }) => {
      const { rows } = foldIntoOthers(aggregatedData, {
        ...foldByQuantity,
        limit,
      });
      // all rows come back as normal rows, no `Others`
      expect(rows.map((row) => row.id)).toEqual([
        "Bergen",
        "Oslo",
        "Trondheim",
      ]);
    });
  });

  describe("with `topIds`", () => {
    it("keeps `topIds` rows in the order of `topIds`, not by `rankBy`");
    it("skips `topIds` that aren't in rows");
    it("never unfolds rest");
    it("adds an `Others` with zero sums when rest is empty");
  });

  describe("the `Others` row", () => {
    it('has the id "others"');
    it("sums each `fieldsToSum` field across the folded rows");
    it("gets its label from `othersFields`, given the number of folded rows");
  });

  describe("`otherIds`", () => {
    it("holds the ids of the rows folded into `Others`");
    it("holds every id not in `topIds` when `topIds` are passed");
    it("is [] when `topIds` are passed and rest is empty");
    it("is [] when rest is unfolded");
  });
});
