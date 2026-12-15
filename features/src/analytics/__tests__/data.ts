import { aggregateBy, foldIntoOthers } from "@a2zb/lib";

import type { Filter } from "../../filtering/index.js";
import { buildDimensionBreakdown } from "../build-dimension-breakdown.js";

export type Order = { city: string };

// 2 orders in each of the 4 big cities, 1 in each of the 3 small ones.
// With a limit of 4, the small ones go into "Others".
const orders: Order[] = [
  ...["oslo", "bergen", "trondheim", "stavanger"].flatMap((city) => [
    { city },
    { city },
  ]),
  { city: "hamar" },
  { city: "moss" },
  { city: "bodo" },
];

function aggregateByCity(items: Order[], limit: number, topIds?: string[]) {
  const cities = aggregateBy(items, {
    getKey: (order) => order.city,
    create: (order) => ({ id: order.city, total: 0 }),
    aggregate: (row) => {
      row.total++;
    },
  });

  return foldIntoOthers(cities, {
    limit,
    topIds,
    rankBy: "total",
    fieldsToSum: ["total"],
    othersFields: () => ({}),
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

export function cityBreakdown(selected: string[]) {
  return buildDimensionBreakdown(
    orders,
    selectCities(selected),
    "city",
    aggregateByCity,
    4,
  );
}
