import { describe, expect, it, vi } from "vitest";

import { Order, testData } from "./data.js";
import { aggregateBy } from "../aggregate.js";

describe("aggregateBy", () => {
  const accumulate = (
    filterClause: (order: Order) => boolean,
    field: "price" | "quantity",
  ) =>
    testData.filter(filterClause).reduce((acc, curr) => acc + curr[field], 0);

  it("groups items by key", () => {
    const result = aggregateBy(testData, {
      getKey: (o) => o.city,
      create: (o) => ({ city: o.city, ids: [] as number[] }),
      aggregate: (entry, o) => entry.ids.push(o.id),
    });

    expect(result).toEqual([
      { city: "Oslo", ids: [1, 2, 4] },
      { city: "Bergen", ids: [3, 6, 8] },
      { city: "Trondheim", ids: [5, 7] },
    ]);
  });

  it("sums values per group", () => {
    const result = aggregateBy(testData, {
      getKey: (o) => o.city,
      create: (o) => ({ city: o.city, quantity: 0 }),
      aggregate: (entry, o) => (entry.quantity += o.quantity),
    });

    expect(result).toEqual([
      {
        city: "Oslo",
        quantity: accumulate((o) => o.city === "Oslo", "quantity"),
      },
      {
        city: "Bergen",
        quantity: accumulate((o) => o.city === "Bergen", "quantity"),
      },
      {
        city: "Trondheim",
        quantity: accumulate((o) => o.city === "Trondheim", "quantity"),
      },
    ]);
  });

  // create is called when an entry is not created in the key -> value map yet
  // this *must* happen once for every key
  it("calls create once per key", () => {
    const create = vi.fn((o: Order) => ({
      init: 0,
    }));

    const result = aggregateBy(testData, {
      getKey: (o) => o.city,
      create,
      aggregate: () => {},
    });

    expect(create).toHaveBeenCalledTimes(3);
    expect(create.mock.calls.map(([o]) => o.id)).toEqual([1, 3, 5]);
  });

  it("returns groups in first-seen order");
  it("returns [] for empty input");
  it("groups composite keys only when getKey returns a string");
});
