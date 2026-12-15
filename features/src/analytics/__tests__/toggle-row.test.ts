import { describe, it, expect } from "vitest";
import { act, renderHook } from "@testing-library/react";

import { getSelectedIds } from "../../filtering/index.js";
import { useFilters } from "../../filtering/react/index.js";
import { toggleRow } from "../toggle-row.js";
import { cityBreakdown, isCity, type Order } from "./data.js";

// clicks the rows one by one, returns the selected ids after the last click
function clickRows(...ids: string[]) {
  const { result } = renderHook(() => useFilters<Order>());
  const selected = () => getSelectedIds(result.current.filters, "city");

  for (const id of ids) {
    act(() =>
      toggleRow(id, {
        filterId: "city",
        breakdown: cityBreakdown(selected()),
        buildPredicate: isCity,
        actions: result.current,
      }),
    );
  }

  return selected();
}

describe("toggleRow", () => {
  it("selects a row, and deselects it on the next click", () => {
    expect(clickRows("oslo")).toEqual(["oslo"]);
    expect(clickRows("oslo", "oslo")).toEqual([]);
  });

  it("selects everything inside Others, and deselects it on the next click", () => {
    expect(clickRows("others")).toEqual(["hamar", "moss", "bodo"]);
    expect(clickRows("others", "others")).toEqual([]);
  });

  it("keeps Others selected when another row is clicked", () => {
    expect(clickRows("others", "oslo")).toEqual([
      "hamar",
      "moss",
      "bodo",
      "oslo",
    ]);
  });

  it("clears the filter when the last row is clicked", () => {
    const allButOne = ["others", "oslo", "bergen", "trondheim"];

    expect(clickRows(...allButOne)).toHaveLength(6);
    expect(clickRows(...allButOne, "stavanger")).toEqual([]);
  });
});
