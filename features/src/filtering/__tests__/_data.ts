import type { Filter } from "../index.js";

export type Item = { city: string; color: string };

export const items: Item[] = [
  { city: "oslo", color: "red" },
  { city: "oslo", color: "blue" },
  { city: "bergen", color: "red" },
];

// city is oslo or bergen, and color is red
export const filters: Filter<Item>[] = [
  {
    id: "city",
    predicates: [
      { id: "oslo", predicate: (item) => item.city === "oslo" },
      { id: "bergen", predicate: (item) => item.city === "bergen" },
    ],
  },
  {
    id: "color",
    predicates: [{ id: "red", predicate: (item) => item.color === "red" }],
  },
];
