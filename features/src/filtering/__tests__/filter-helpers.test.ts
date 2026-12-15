import { describe, it, expect } from "vitest";

import { applyFiltersExcept, getSelectedIds, type Filter } from "../index.js";

type Item = { city: string; color: string };

const items: Item[] = [
  { city: "oslo", color: "red" },
  { city: "oslo", color: "blue" },
  { city: "bergen", color: "red" },
];

const filters: Filter<Item>[] = [
  {
    id: "city",
    predicates: [{ id: "oslo", predicate: (item) => item.city === "oslo" }],
  },
  {
    id: "color",
    predicates: [{ id: "red", predicate: (item) => item.color === "red" }],
  },
];

describe("getSelectedIds", () => {
  it("returns the selected ids of one filter", () => {
    expect(getSelectedIds(filters, "city")).toEqual(["oslo"]);
  });

  it("returns an empty list when the filter is not set", () => {
    expect(getSelectedIds(filters, "size")).toEqual([]);
  });
});

describe("applyFiltersExcept", () => {
  it("applies every filter except the given one", () => {
    expect(applyFiltersExcept(items, filters, "city")).toEqual([
      { city: "oslo", color: "red" },
      { city: "bergen", color: "red" },
    ]);
  });
});
