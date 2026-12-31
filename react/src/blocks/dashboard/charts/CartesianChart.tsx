import {
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
  type BarChart as RechartsBarChart,
} from "recharts";
import type { ReactNode } from "react";

import { getChartData } from "./chart-data.js";
import { Tooltip } from "./tooltip/Tooltip.js";
import type { ChartProps } from "./types.js";

type CartesianChartProps<T> = ChartProps<T> & {
  // the recharts chart to draw in. it matters which one: only its BarChart
  // highlights the whole column on hover
  chart: typeof RechartsBarChart;
  // draws the data, eg one <Bar> per series
  children: (data: ReturnType<typeof getChartData<T>>) => ReactNode;
};

// shared by all charts with an x and y axis
export function CartesianChart<T>(props: CartesianChartProps<T>) {
  const {
    chart: Chart,
    children,
    series,
    dataKey,
    onCategoryClick,
    formatCategory,
    legend,
    tooltipClassName,
  } = props;

  const data = getChartData(props);

  return (
    <>
      <ResponsiveContainer width="100%" height="100%">
        <Chart data={data.chartData} barCategoryGap="30%">
          <CartesianGrid vertical={false} stroke="var(--color-extra-faint)" />
          <XAxis
            dataKey={dataKey}
            axisLine={false}
            tickLine={false}
            height={60}
            interval={0}
            tick={({ x, y, payload }) => (
              <text
                x={x}
                y={y}
                dy={16}
                textAnchor="end"
                transform={`rotate(-10, ${x}, ${y})`}
                fill={
                  data.isCategoryRelevant(payload.value)
                    ? "var(--subtle)"
                    : "var(--faint)"
                }
                fontSize={12}
                style={{ cursor: "pointer" }}
                onClick={() => onCategoryClick?.(payload.value)}
              >
                {formatCategory ? formatCategory(payload.value) : payload.value}
              </text>
            )}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
            tick={{ fill: "var(--subtle)", fontSize: 12 }}
          />
          <RechartsTooltip
            cursor={{ fill: "var(--accent)", opacity: 0.06 }}
            content={
              <Tooltip
                formatLabel={formatCategory}
                className={tooltipClassName}
              />
            }
          />
          {children(data)}
        </Chart>
      </ResponsiveContainer>

      {legend?.({ series })}
    </>
  );
}
