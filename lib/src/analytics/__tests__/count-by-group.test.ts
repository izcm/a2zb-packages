import { describe, it } from "vitest";

describe("countByGroup", () => {
  it("counts each value of a field, per group", () => {});

  it("sets total to the sum of the counts");
  it("copies every field returned by `getGroup` onto the group's row");
  it("returns [] for empty input");

  describe("passing `values`", () => {
    it("leaves items out of `total` for values not specified");
    it("sets the count to 0 for a value that no items have");

    // say you count values in the field `product`, and only want to count "tea".
    // you group by city and don't pass `groups`, so every city in `items` gets a row.
    // so what happens to Trondheim, which has orders, but none with "tea"?
    // it is still a group, so it's included in the result, with all its counts set to 0.
    it(
      "returns a row with all counts at 0 for a group whose items have none of the passed `values`",
    );
  });

  describe("passing `groups`", () => {
    it("only includes the groups specified");
    it("returns a row of 0s for a group with no items");
    it("returns the groups in the order they were passed");
  });
});
