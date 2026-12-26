import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";

import { useFilters, UseFiltersResult } from "../use-filters.js";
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
    const cityFilter = {
      id: "city",
      predicates: [{ id: "bergen", predicate: isCity("bergen") }],
    };

    it("adds `otherIds` to an active filter and keeps its other predicates", () => {
      // it needs to remove all of these predicates
      const otherPredicates = [
        { id: "other1", predicate: () => true },
        { id: "other2", predicate: () => true },
      ];

      const { run, getFilters } = setup(["bergen"]);
    });

    it("creates the filter with `otherIds` when `filterId` is not active");

    it("removes all `otherId` predicates when one or more of `otherIds` are already part of filter (`someSelected` is true)", () => {});
  });
});
