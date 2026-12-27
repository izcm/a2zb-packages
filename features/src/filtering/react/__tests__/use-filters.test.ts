import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";

import { useFilters, UseFiltersResult } from "../use-filters.js";
import { getSelectedIds } from "../../get-selected-ids.js";
import type { Filter, FilterActions } from "../../types.js";
import type { Item } from "../../__tests__/_data.js";

describe("useFilters", () => {
  function renderHookWith(...params: Parameters<typeof useFilters<Item>>) {
    const { result } = renderHook(() => useFilters<Item>(...params));

    return {
      hook: result,
      getFilters: () => result.current.filters,
      run: (action: (actions: FilterActions<Item>) => void) =>
        act(() => action(result.current)),
    };
  }

  // a function that returns another function
  const isCity = (city: string) => (item: Item) => item.city === city;

  function setup(predicateIds: string[]) {
    const rendered = renderHookWith([
      {
        id: "city",
        predicates: predicateIds.map((id) => ({ id, predicate: isCity(id) })),
      },
    ]);
    expect(rendered.getFilters()[0]?.predicates).toHaveLength(
      predicateIds.length,
    );

    return rendered;
  }

  describe("toggleFilterPredicate", () => {
    it("adds a new predicate", () => {
      const { run, getFilters } = setup([]);
      run((a) => a.toggleFilterPredicate("city", "bergen", isCity("bergen")));
      expect(getFilters()).toEqual([
        {
          id: "city",
          predicates: [{ id: "bergen", predicate: expect.any(Function) }],
        },
      ]);
    });

    it("removes a predicate that is already part of filter", () => {
      const { run, getFilters } = setup(["bergen", "oslo"]);
      run((a) => a.toggleFilterPredicate("city", "bergen", isCity("bergen")));
      expect(getFilters()[0]?.predicates.map((p) => p.id)).toEqual(["oslo"]); // check also tells us bergen predicate is removed
    });

    it("removes a filter when its last predicate is removed", () => {
      const { run, getFilters } = setup(["bergen"]);
      run((a) => a.toggleFilterPredicate("city", "bergen", isCity("bergen")));
      expect(getFilters()).toEqual([]);
    });
  });

  describe("removeFilter", () => {
    it("removes only the filter that matches `filterId`", () => {
      const color = {
        id: "color",
        predicates: [{ id: "red", predicate: () => true }],
      };

      const { run, getFilters } = renderHookWith([
        {
          id: "city",
          predicates: [{ id: "bergen", predicate: isCity("bergen") }],
        },
        color,
      ]);
      expect(getFilters()).toHaveLength(2);

      run((a) => a.removeFilter("city"));
      expect(getFilters()).toEqual([color]);
    });
  });

  describe("toggleOthers", () => {
    // make a random with a whatever value color
    const itemFn = (city: string): Item => ({ city, color: "any" });

    it("adds `otherIds` to an active filter and keeps its other predicates", () => {
      const { run, getFilters } = setup(["bergen"]);

      // the function should add all of these predicates
      const otherPredicateIds = ["other_1", "other_2"];
      run((a) => a.toggleOthers("city", otherPredicateIds, isCity));

      const cityPredicates = getFilters().find(
        (filter) => filter.id === "city",
      )?.predicates;

      expect(cityPredicates).toBeDefined();
      expect(cityPredicates).toEqual([
        { id: "bergen", predicate: expect.any(Function) },
        { id: "other_1", predicate: expect.any(Function) },
        { id: "other_2", predicate: expect.any(Function) },
      ]);

      const predicate = (pId: string) =>
        cityPredicates!.find((p) => p.id === pId)!.predicate;

      expect(predicate("other_1")(itemFn("other_1"))).toBe(true);
      expect(predicate("other_2")(itemFn("other_2"))).toBe(true);
      expect(predicate("other_1")(itemFn("other_2"))).toBe(false);
    });

    it("creates the filter with `otherIds` when `filterId` is not active", () => {
      const { run, getFilters } = renderHookWith();
      run((a) => a.toggleOthers("city", ["other_1", "other_2"], isCity));
      expect(getSelectedIds(getFilters(), "city")).toEqual([
        "other_1",
        "other_2",
      ]);
    });

    it("removes all `otherId` predicates when one or more of `otherIds` are already part of filter (`someSelected` is true)", () => {
      // only other_1 is selected, not other_2
      const { run, getFilters } = setup(["bergen", "other_1"]);
      run((a) => a.toggleOthers("city", ["other_1", "other_2"], isCity));
      expect(getSelectedIds(getFilters(), "city")).toEqual(["bergen"]);
    });
  });
});
