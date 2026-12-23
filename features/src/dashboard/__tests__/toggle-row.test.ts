import { describe, it, expect, vi } from "vitest";
import { toggleRow } from "../toggle-row.js";

describe("toggleRow", () => {
  // fresh mocks for every test, so calls from one test don't show up in another
  const makeActions = () => ({
    toggleFilterPredicate: vi.fn(),
    toggleOthers: vi.fn(),
    removeFilter: vi.fn(),
  });

  const options = {
    filterId: "city",
    allIds: ["oslo", "bergen", "others"],
    selectedIds: [],
    buildPredicate: (city: string) => (order: { city: string }) =>
      order.city === city,
  };

  const otherIds = ["moss", "hamar"];

  it("calls `removeFilter` when `rowId` is the only unselected id", () => {
    const actions = makeActions();
    toggleRow("bergen", {
      ...options,
      selectedIds: ["oslo", "others"],
      actions,
    });

    expect(actions.removeFilter).toHaveBeenCalledWith("city");
    expect(actions.toggleFilterPredicate).not.toHaveBeenCalled();
  });

  it("calls `toggleFilterPredicate` when `rowId` isn't the only unselected id", () => {
    const actions = makeActions();
    toggleRow("bergen", { ...options, selectedIds: ["oslo"], actions });

    expect(actions.toggleFilterPredicate).toHaveBeenCalledWith(
      "city",
      "bergen",
      expect.any(Function),
    );
    // the predicate is built for "bergen"
    const predicate = actions.toggleFilterPredicate.mock.calls[0]?.[2];
    expect(predicate({ city: "bergen" })).toBe(true);
    expect(predicate({ city: "oslo" })).toBe(false);
    expect(actions.removeFilter).not.toHaveBeenCalled();
  });

  describe('when `rowId` is `"others"`', () => {
    it("calls `toggleOthers` if `otherIds` is passed", () => {
      const actions = makeActions();
      toggleRow("others", { ...options, otherIds, actions });

      expect(actions.toggleOthers).toHaveBeenCalledWith(
        "city",
        otherIds,
        options.buildPredicate,
      );
      expect(actions.toggleFilterPredicate).not.toHaveBeenCalled();
    });

    it("calls `toggleFilterPredicate` if `otherIds` is not passed", () => {
      const actions = makeActions();
      toggleRow("others", { ...options, actions });

      expect(actions.toggleFilterPredicate).toHaveBeenCalledWith(
        "city",
        "others",
        expect.any(Function),
      );
      expect(actions.toggleOthers).not.toHaveBeenCalled();
    });

    // "it" being "others"
    it("calls `removeFilter` if it is the only unselected id", () => {
      const actions = makeActions();
      toggleRow("others", {
        ...options,
        selectedIds: ["oslo", "bergen"],
        otherIds,
        actions,
      });

      expect(actions.removeFilter).toHaveBeenCalledWith("city");
      expect(actions.toggleOthers).not.toHaveBeenCalled();
    });
  });
});
