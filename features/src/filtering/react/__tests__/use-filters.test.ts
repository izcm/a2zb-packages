import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";

import { useFilters } from "../use-filters.js";
import type { Filter } from "../../types.js";
import type { Item } from "../../__tests__/_data.js";

describe("useFilters", () => {
  function renderHookWith(...params: Parameters<typeof useFilters<Item>>) {
    const { result } = renderHook(() => useFilters<Item>(...params));
    return { hook: result, getFilters: () => result.current.filters };
  }

  const isCity = (city: string) => (item: Item) => item.city === city;

  describe("toggleFilterPredicate", () => {
    it("adds a new predicate", () => {
      const { hook, getFilters } = renderHookWith();

      act(() => {
        hook.current.toggleFilterPredicate(
          "city",
          "bergen",
          (item) => item.city === "bergen",
        );
      });

      expect(getFilters()).toEqual([
        {
          id: "city",
          predicates: [{ id: "bergen", predicate: expect.any(Function) }],
        },
      ]);
    });

    it("removes a predicate that is already part of filter", () => {
      const { hook, getFilters } = renderHookWith([
        {
          id: "city",
          predicates: [
            { id: "bergen", predicate: isCity("bergen") },
            { id: "oslo", predicate: isCity("oslo") },
          ],
        },
      ]);

      act(() =>
        hook.current.toggleFilterPredicate("city", "bergen", isCity("bergen")),
      );

      expect(getFilters()[0]?.predicates.map((p) => p.id)).toEqual(["oslo"]);
    });

    it("removes a filter when its last predicate is removed");
  });

  describe("removeFilter", () => {
    it("removes only the filter that matches `filterId`", () => {});
  });

  describe("toggleOthers", () => {
    it("adds `otherIds` to an active filter and keeps its other predicates");
    it("creates the filter with `otherIds` when `filterId` is not active");

    it("removes all `otherId` predicates when one or more of `otherIds` are already part of filter (`someSelected` is true)", () => {});
  });
});
