import { describe, it, expect } from "vitest";
import { isLastToSelect } from "../is-last-to-select.js";

describe("isLastToSelect", () => {
  const options = { selectedIds: [], allIds: ["a", "b", "c"] };

  it("returns true for an id that is not selected while all others are", () => {
    expect(
      isLastToSelect("a", {
        ...options,
        selectedIds: ["b", "c"],
      }),
    ).toBe(true);
  });

  it("returns false when the id and another id is not selected", () => {
    expect(isLastToSelect("a", { ...options, selectedIds: ["c"] })).toBe(false); // b is also not selected
  });

  it("returns false for an id that is already selected", () => {
    expect(isLastToSelect("a", { ...options, selectedIds: ["a"] })).toBe(false);
  });
});
