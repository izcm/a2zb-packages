import { describe, expect, it } from "vitest";
import { getSelectedIds } from "../get-selected-ids.js";
import { filters } from "./_data.js";

describe("getSelectedIds", () => {
  it("returns only the predicate ids of the filter with `filterId`", () => {
    expect(getSelectedIds(filters, "city")).toEqual(["oslo", "bergen"]);
  });

  it("returns [] when passed empty filters", () => {
    expect(getSelectedIds([], "city")).toEqual([]);
  });

  it("returns [] for non-existing `filterId`", () => {
    expect(getSelectedIds(filters, "nope")).toEqual([]);
  });
});
