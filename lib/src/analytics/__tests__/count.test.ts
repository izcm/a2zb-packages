import { describe, expect, it } from "vitest";
import { Order, testData } from "./_data.js";
import { countFieldValues } from "../count.js";

describe("countFieldValues", () => {
  it("counts how many items have each value of a field", () => {
    expect(countFieldValues(testData, "city")).toEqual({
      Oslo: 3,
      Bergen: 3,
      Trondheim: 2,
    });
  });

  it("returns {} when items is empty", () => {
    expect(countFieldValues([] as Order[], "city")).toEqual({});
  });

  it('counts 2 and "2" as the same value', () => {
    expect(countFieldValues([{ color: 2 }, { color: "2" }], "color")).toEqual({
      "2": 2,
    });
  });

  it.each([
    ["true", true],
    ["false", false],
    ["a number", 2],
    ["0", 0],
    ["a string", "red"],
  ])("counts field values that are %s", (_type, value) => {
    const result = countFieldValues(
      Array.from({ length: 3 }, () => ({ color: value })),
      "color",
    );
    expect(result).toEqual({ [`${value}`]: 3 });
  });
});
