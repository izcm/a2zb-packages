import { describe, expect, it, vi } from "vitest";

import { Order, testData } from "./data.js";
import { aggregateBy, type AggregateByOptions } from "../aggregate.js";

describe("aggregateBy", () => {
  const accumulate = (
    filterClause: (order: Order) => boolean,
    field: "price" | "quantity",
  ) =>
    testData.filter(filterClause).reduce((acc, curr) => acc + curr[field], 0);

  const sumQuantityByCity: AggregateByOptions<
    Order,
    string,
    { city: string; quantity: number }
  > = {
    getKey: (o) => o.city,
    create: (o) => ({ city: o.city, quantity: 0 }),
    aggregate: (entry, o) => (entry.quantity += o.quantity),
  };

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
    const result = aggregateBy(testData, sumQuantityByCity);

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
    const create = vi.fn((o: Order) => ({ city: o.city, quantity: 0 }));

    aggregateBy(testData, { ...sumQuantityByCity, create });

    expect(create).toHaveBeenCalledTimes(3);
    expect(create.mock.calls.map(([o]) => o.id)).toEqual([1, 3, 5]);
  });

  // the return value of aggregateBy should be in
  // first key .. last key order
  it("returns groups in first-seen order", () => {
    const result = aggregateBy(testData, sumQuantityByCity);

    expect(result.map((r) => r.city)).toEqual(["Oslo", "Bergen", "Trondheim"]);
  });

  it("returns [] for empty input", () => {
    expect(aggregateBy([], sumQuantityByCity)).toEqual([]);
  });

  // when composite key is a string, it should work
  // since a string is not a reference and will match when we compare
  it("groups by a composite key joined into a string", () => {
    // bergen and coffee exists twice
    // so there should be 7 groups
    const result = aggregateBy(testData, {
      getKey: (o) => `${o.city}:${o.product}`,
      create: (o) => ({ name: `${o.city}:${o.product}`, count: 0 }),
      aggregate: (entry) => entry.count++,
    });

    expect(result).toHaveLength(7);
    expect(result.find((e) => e.name === "Bergen:coffee")?.count).toBe(2);
  });

  // an object or array key doesn't group: getKey builds a new one for every
  // item, and Map compares objects by reference, so no two keys ever match
  it("does not group array keys, since Map compares them by reference", () => {
    // bergen and coffee exists twice, but each order gets its own array key
    // so there should be 8 groups, one per order
    const result = aggregateBy(testData, {
      getKey: (o) => [o.city, o.product],
      create: (o) => ({ name: `${o.city}:${o.product}`, count: 0 }),
      aggregate: (entry) => entry.count++,
    });

    expect(result).toHaveLength(8);
    expect(result.filter((e) => e.name === "Bergen:coffee")).toHaveLength(2);
  });
});
