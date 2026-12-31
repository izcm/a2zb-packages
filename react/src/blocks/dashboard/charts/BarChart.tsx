import { Bar, BarChart as RechartsBarChart, Rectangle } from "recharts";

import { CartesianChart } from "./CartesianChart.js";
import type { ChartProps } from "./types.js";

export function BarChart<T>(props: ChartProps<T>) {
  const { dataKey, onCategoryClick } = props;

  return (
    <CartesianChart {...props} chart={RechartsBarChart}>
      {({ relevantSeries, isCategoryRelevant }) =>
        relevantSeries.map((serie, i, all) => (
          <Bar
            key={serie.key}
            dataKey={serie.key}
            name={serie.label}
            stackId="stack"
            fill={`var(--${serie.color})`}
            radius={i === all.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
            shape={(props) => {
              const value = props.payload[dataKey] as string;
              return (
                <Rectangle
                  {...props}
                  fillOpacity={isCategoryRelevant(value) ? 1 : 0.0}
                  stroke={isCategoryRelevant(value) ? "none" : "var(--muted)"}
                  strokeOpacity={0.2}
                  strokeDasharray={8}
                  // click reads the category off this bar's own payload —
                  // not the chart-level activeLabel, which is derived from
                  // hover state and goes stale on touch devices
                  style={{ cursor: "pointer" }}
                  onClick={() => onCategoryClick?.(value)}
                />
              );
            }}
          />
        ))
      }
    </CartesianChart>
  );
}
