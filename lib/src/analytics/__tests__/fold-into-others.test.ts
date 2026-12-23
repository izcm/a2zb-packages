import { beforeEach, describe, expect, it, vi } from "vitest";
import { aggregateBy } from "../aggregate.js";
import {
  sumQuantityAndPriceByCity,
  sumQuantityByCity,
  testData,
} from "./_data.js";
import { foldIntoOthers, FoldIntoOthersOptions } from "../fold-into-others.js";

describe("foldIntoOthers", () => {
  let aggregatedData: { id: string; city: string; quantity: number }[];

  beforeEach(() => {
    aggregatedData = aggregateBy(testData, sumQuantityByCity).map((r) => ({
      ...r,
      id: r.city.toLowerCase(), // id is obligatory for folding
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
        "bergen",
        "oslo",
        "trondheim",
      ]);
    });

    it("does not reorder the input rows", () => {
      foldIntoOthers(aggregatedData, foldByQuantity);
      expect(aggregatedData.map((row) => row.id)).toEqual([
        "oslo",
        "bergen",
        "trondheim",
      ]);
    });

    it("returns [] for empty rows", () => {
      const { rows } = foldIntoOthers([], foldByQuantity);
      expect(rows).toEqual([]);
    });

    // 3 cities: limit 2 leaves 1 row in rest, limit 3 leaves 0
    it.each([
      ["1 row", 2],
      ["0 rows", 3],
    ])("unfolds rest when it has %s", (_rest, limit) => {
      const { rows } = foldIntoOthers(aggregatedData, {
        ...foldByQuantity,
        limit,
      });
      // all rows come back as normal rows, no `Others`
      expect(rows.map((row) => row.id)).toEqual([
        "bergen",
        "oslo",
        "trondheim",
      ]);
    });
  });

  describe("with `topIds`", () => {
    it("keeps `topIds` rows in the order of `topIds`, not by `rankBy`", () => {
      const { rows } = foldIntoOthers(aggregatedData, {
        ...foldByQuantity,
        topIds: ["trondheim", "oslo", "bergen"],
      });

      expect(rows.map((row) => row.id)).toEqual([
        "trondheim",
        "oslo",
        "bergen",
        "others",
      ]);
    });

    it("skips `topIds` that aren't in rows", () => {
      const { rows, otherIds } = foldIntoOthers(aggregatedData, {
        ...foldByQuantity,
        topIds: ["oslo", "nope"],
      });

      expect(rows.map((row) => row.id)).toEqual(["oslo", "others"]);
      expect(otherIds).toHaveLength(2);
    });

    it.each([
      ["1 row", ["bergen", "oslo"], 3], // trondheim (3) left in rest
      ["0 rows", ["bergen", "oslo", "trondheim"], 0], // nothing left in rest
    ])("never unfolds rest when it has %s", (_rest, topIds, quantity) => {
      const { rows } = foldIntoOthers(aggregatedData, {
        ...foldByQuantity,
        topIds,
      });

      expect(rows.map((row) => row.id)).toEqual([...topIds, "others"]);
      expect(rows.at(-1)?.quantity).toBe(quantity);
    });
  });

  describe("the `Others` row", () => {
    it('has the id "others"', () => {
      expect(
        foldIntoOthers(aggregatedData, { ...foldByQuantity, limit: 1 }).rows,
      ).toContainEqual(expect.objectContaining({ id: "others" }));
    });

    it("sums each `fieldsToSum` field across the folded rows", () => {
      const aggregatedByQuantityAndPrice = aggregateBy(
        testData,
        sumQuantityAndPriceByCity,
      ).map((r) => ({ ...r, id: r.city.toLowerCase() }));

      const { rows } = foldIntoOthers(aggregatedByQuantityAndPrice, {
        limit: 1,
        rankBy: "quantity",
        fieldsToSum: ["quantity", "price"],
        othersFields: (c) => ({ city: "whatever" }),
      });

      // bergen has top quantity so it will be in top 1
      // oslo + trondheim, price = 545, quantity: 7
      expect(rows.find((row) => row.id === "others")).toMatchObject({
        price: 545,
        quantity: 7,
      });
    });

    it("calls `othersFields` with the number of folded rows", () => {
      const othersFields = vi.fn();
      foldIntoOthers(aggregatedData, {
        ...foldByQuantity,
        othersFields,
        limit: 1,
      });
      expect(othersFields).toHaveBeenCalledWith(2);
    });
  });

  describe("`otherIds`", () => {
    it("holds the ids of the rows folded into `Others`", () => {
      expect(
        foldIntoOthers(aggregatedData, {
          ...foldByQuantity,
          limit: 0,
        }).otherIds,
      ).toEqual(expect.arrayContaining(["oslo", "trondheim", "bergen"]));
    });

    it("holds every id not in `topIds` when `topIds` are passed", () => {
      expect(
        foldIntoOthers(aggregatedData, {
          ...foldByQuantity,
          topIds: ["oslo"],
        }).otherIds,
      ).toEqual(expect.arrayContaining(["trondheim", "bergen"]));
    });

    it("is [] when `topIds` are passed and rest is empty", () => {
      expect(
        foldIntoOthers(aggregatedData, {
          ...foldByQuantity,
          topIds: ["oslo", "trondheim", "bergen"],
        }).otherIds,
      ).toEqual([]);
    });

    it.each([
      ["1 row", 2],
      ["0 rows", 3],
    ])("is [] when rest is unfolded with %s", (_rest, limit) => {
      expect(
        foldIntoOthers(aggregatedData, { ...foldByQuantity, limit }).otherIds,
      ).toEqual([]);
    });
  });
});
