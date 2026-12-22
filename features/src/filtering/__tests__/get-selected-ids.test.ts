import { describe, expect, it } from "vitest";
import { getSelectedIds } from "../get-selected-ids";

describe("getSelectedIds", () => {
  const filters = [
    {
      id: "status",
      predicates: [
        { id: "open", predicate: () => true },
        { id: "closed", predicate: () => true },
      ],
    },
    { id: "city", predicates: [{ id: "oslo", predicate: () => true }] },
  ];

  it("returns only the predicate ids of the filter with `filterId`", () => {
    expect(getSelectedIds(filters, "status")).toEqual(["open", "closed"]);
  });

  it("returns [] when passed empty filters", () => {
    expect(getSelectedIds([], "status")).toEqual([]);
  });

  it("returns [] for non-existing `filterId`", () => {
    expect(getSelectedIds(filters, "nope")).toEqual([]);
  });
});
