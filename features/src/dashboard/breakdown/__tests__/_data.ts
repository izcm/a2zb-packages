import { aggregateBy, foldIntoOthers } from "@a2zb/lib";

import type { Filter } from "../../../filtering/index.js";
import { buildDimensionBreakdown } from "../build-dimension-breakdown.js";

export type Order = { city: string; product: string };

// every field has a default, so you only write the ones you care about
export function makeOrders(
  count: number,
  overrides: Partial<Order> = {},
): Order[] {
  return Array.from({ length: count }, () => ({
    city: "oslo",
    product: "coffee",
    ...overrides,
  }));
}

// With a limit of 3, the 3 small cities go into "Others".
//
//            coffee  tea
// oslo       2       1
// bergen     2       1
// stavanger  2       1
// hamar      0       2   <- most tea, but still a small city
// moss       1       0
// trondheim  1       0
export const orders: Order[] = [
  ...makeOrders(2, { city: "oslo" }),
  ...makeOrders(1, { city: "oslo", product: "tea" }),
  ...makeOrders(2, { city: "bergen" }),
  ...makeOrders(1, { city: "bergen", product: "tea" }),
  ...makeOrders(2, { city: "stavanger" }),
  ...makeOrders(1, { city: "stavanger", product: "tea" }),
  ...makeOrders(2, { city: "hamar", product: "tea" }),
  ...makeOrders(1, { city: "moss" }),
  ...makeOrders(1, { city: "trondheim" }),
];

export function aggregateByCity(
  items: Order[],
  limit: number,
  topIds?: string[],
) {
  const cities = aggregateBy(items, {
    getKey: (order) => order.city,
    create: (order) => ({
      id: order.city,
      label: order.city.charAt(0).toUpperCase() + order.city.slice(1),
      total: 0,
    }),
    aggregate: (row) => {
      row.total++;
    },
  });

  return foldIntoOthers(cities, {
    limit,
    topIds,
    rankBy: "total",
    fieldsToSum: ["total"],
    othersFields: () => ({ label: "Others" }),
  });
}

export const isCity = (city: string) => (order: Order) => order.city === city;

export function selectCities(cities: string[]): Filter<Order>[] {
  if (cities.length === 0) return [];
  return [
    {
      id: "city",
      predicates: cities.map((id) => ({ id, predicate: isCity(id) })),
    },
  ];
}

export const onlyTea: Filter<Order> = {
  id: "product",
  predicates: [{ id: "tea", predicate: (order) => order.product === "tea" }],
};

export function cityBreakdown(
  selected: string[],
  otherFilters: Filter<Order>[] = [],
) {
  return buildDimensionBreakdown(
    orders,
    [...selectCities(selected), ...otherFilters],
    "city",
    aggregateByCity,
    3,
  );
}
