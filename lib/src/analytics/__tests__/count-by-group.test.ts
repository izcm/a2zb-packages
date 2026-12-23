import { describe, expect, it } from "vitest";
import { countByGroup, CountByGroupOptions } from "../count-by-group.js";
import { Order, testData } from "./_data.js";

describe("countByGroup", () => {
  const countProductByCity: CountByGroupOptions<Order, { id: string }, string> =
    {
      getGroup: (o) => ({ id: o.city }),
      getValue: (o) => o.product,
      values: ["coffee", "tea", "mug"],
    };

  it("counts each value of a field and the total, per group", () => {
    const rows = countByGroup(testData, countProductByCity);

    expect(rows).toHaveLength(3);
    expect(rows).toEqual(
      expect.arrayContaining([
        { id: "Oslo", total: 3, coffee: 1, tea: 1, mug: 1 },
        { id: "Bergen", total: 3, coffee: 2, tea: 1, mug: 0 },
        { id: "Trondheim", total: 2, coffee: 1, tea: 0, mug: 1 },
      ]),
    );
  });

  it("copies every field returned by `getGroup` onto the group's row", () => {
    const rows = countByGroup(testData, {
      ...countProductByCity,
      getGroup: (o) => ({ id: o.city, foo: "bar", baz: 123 }),
    });

    for (const row of rows) {
      expect(row).toMatchObject({ foo: "bar", baz: 123 });
    }
  });

  // `countByGroup` uses `aggregateBy`, which returns [] when there are no items.
  // (with `groups` you would still get a row of 0s for each group)
  it("returns [] for empty input", () => {
    expect(countByGroup([], countProductByCity)).toEqual([]);
  });

  it("sets the count to 0 for a value that no items have", () => {
    const rows = countByGroup(testData, {
      ...countProductByCity,
      values: ["nope"],
    });

    expect(rows).toHaveLength(3);

    for (const row of rows) {
      expect(row).toHaveProperty("nope", 0);
    }
  });

  describe("with only some of the values", () => {
    // Bergen    coffee 2, tea 1, mug 0
    // when excluding "coffee" from values `total` should not include its count
    it("leaves items with other values out of `total`", () => {
      expect(
        countByGroup(testData, {
          ...countProductByCity,
          values: ["tea", "mug"],
        }).find((row) => row.id === "Bergen"),
      ).toHaveProperty("total", 1);
    });

    // say you count values in the field `product`, and only want to count "tea".
    // you group by city and don't pass `groups`, so every city in `items` gets a row.
    // so what happens to Trondheim, which has orders, but none with "tea"?
    // it is still a group, so it's included in the result, with all its counts set to 0.
    it("returns a row with all counts set to 0 for a group where no item has one of the values", () => {
      const rows = countByGroup(testData, {
        ...countProductByCity,
        values: ["tea"],
      });

      expect(rows).toContainEqual({ id: "Trondheim", total: 0, tea: 0 });
    });
  });

  // when the consumer passes `groups`, only those groups get a row.
  // that includes groups with no items, eg Stavanger: nothing in `items` mentions it,
  // but it still gets a row with all counts set to 0, because it's listed in `groups`.
  //
  // where does Stavanger's row come from?
  // - no items, and not in `groups`: it never gets a row
  // - has items: `aggregateBy` creates the row when it sees the first one
  // - no items, but in `groups`: the row is created at the very end, just before return
  describe("with `groups`", () => {
    it("only includes the groups specified", () => {
      const rows = countByGroup(testData, {
        ...countProductByCity,
        groups: [{ id: "Oslo" }],
      });

      expect(rows).toHaveLength(1);
      expect(rows.map((row) => row.id)).toEqual(["Oslo"]);
    });

    it("returns a row with all counts set to 0 for a group with no items", () => {
      expect(
        countByGroup(testData, {
          ...countProductByCity,
          groups: [{ id: "Stavanger" }],
        })[0],
      ).toEqual({ id: "Stavanger", total: 0, coffee: 0, tea: 0, mug: 0 });
    });

    it("returns the groups in the order they were passed", () => {
      expect(
        countByGroup(testData, {
          ...countProductByCity,
          groups: [
            { id: "first" },
            { id: "second" },
            { id: "third" },
            { id: "fourth" },
          ],
        }).map((row) => row.id),
      ).toEqual(["first", "second", "third", "fourth"]);
    });
  });
});
