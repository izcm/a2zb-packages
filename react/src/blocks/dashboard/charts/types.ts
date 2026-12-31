import type { ReactNode } from "react";
import type { DataKey } from "recharts";

// the fields of T that hold a number, eg "sent" for { month: string; sent: number }
type NumberKey<T> = {
  [K in keyof T]: T[K] extends number ? K : never;
}[keyof T] &
  string;

// the chart draws series in the order of the array
export type Series<T> = {
  key: NumberKey<T>;
  label: string;
  color: string;
};

// the props every chart takes
export type ChartProps<T> = {
  rows: T[];
  filteredRows: T[];
  series: Series<T>[];
  dataKey: Extract<DataKey<T>, string>;
  selectedCategories?: string[];
  selectedSeriesKeys?: Series<T>["key"][];
  onCategoryClick?: (value: string) => void;
  // display text for a category value (axis tick + tooltip); the raw value
  // is still what selection/clicks use
  formatCategory?: (value: string) => string;
  // render prop, so the caller controls the placement and markup
  legend?: (props: { series: Series<T>[] }) => ReactNode;
  // class for the tooltip, eg "chart-tooltip" from ./tooltip/styles.css.
  // unstyled without it
  tooltipClassName?: string;
};
