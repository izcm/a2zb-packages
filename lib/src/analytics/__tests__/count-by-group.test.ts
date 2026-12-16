import { describe, expect, it } from "vitest";
import { countByGroup, CountByGroupOptions } from "../count-by-group.js";
import { Order, testData } from "./data.js";

describe("countByGroup", () => {
  const countProductByCity: CountByGroupOptions<Order, { id: string }, string> =
    {
      getGroup: (o) => ({ id: o.city }),
      getValue: (o) => o.product,
      values: ["coffee", "tea", "mug"],
    };

  it("counts each value of a field and the total, per group", () => {
    const result = countByGroup(testData, countProductByCity);

    expect(result).toHaveLength(3);
    expect(result).toEqual(
      expect.arrayContaining([
        { id: "Oslo", total: 3, coffee: 1, tea: 1, mug: 1 },
        { id: "Bergen", total: 3, coffee: 2, tea: 1, mug: 0 },
        { id: "Trondheim", total: 2, coffee: 1, tea: 0, mug: 1 },
      ]),
    );
  });

  it("copies every field returned by `getGroup` onto the group's row", () => {
    const result = countByGroup(testData, {
      ...countProductByCity,
      getGroup: (o) => ({ id: o.city, foo: "bar", baz: 123 }),
    });

    for (const row of result) {
      expect(row).toMatchObject({ foo: "bar", baz: 123 });
    }
  });

  // when items are empty, the array of rows have nothing to count
  // `aggregateBy` returns an array of objects
  it("returns [] for empty input", () => {});

  it("sets the count to 0 for a value that no items have");

  describe("with only some of the values", () => {
    it("leaves items with other values out of `total`");

    // say you count values in the field `product`, and only want to count "tea".
    // you group by city and don't pass `groups`, so every city in `items` gets a row.
    // so what happens to Trondheim, which has orders, but none with "tea"?
    // it is still a group, so it's included in the result, with all its counts set to 0.
    it(
      "returns a row with all counts set to 0 for a group where no item has one of the values",
    );
  });

  describe("with `groups`", () => {
    it("only includes the groups specified");
    it("returns a row with all counts set to 0 for a group with no items");
    it("returns the groups in the order they were passed");
  });
});
