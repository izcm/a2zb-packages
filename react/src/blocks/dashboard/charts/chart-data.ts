import type { ChartProps } from "./types.js";

// what a chart should show, given the current selection
export function getChartData<T>({
  rows,
  filteredRows,
  series,
  dataKey,
  selectedCategories = [],
  selectedSeriesKeys = [],
}: Pick<
  ChartProps<T>,
  | "rows"
  | "filteredRows"
  | "series"
  | "dataKey"
  | "selectedCategories"
  | "selectedSeriesKeys"
>) {
  // all series are relevant unless there is a selection and it is NOT included in that selection
  // no selection -> all are relevant, even if there are 0 filtered items with cette status
  const relevantSeries = series.filter((serie) =>
    selectedSeriesKeys.length > 0
      ? selectedSeriesKeys.includes(serie.key)
      : true,
  );

  const zeroedCounts = Object.fromEntries(series.map((s) => [s.key, 0]));

  const chartData = rows.map((row) => {
    const key = dataKey as keyof T;
    const filtered = filteredRows.find((fr) => fr[key] === row[key]);
    return filtered ?? { ...row, ...zeroedCounts };
  });

  // same relevance criteria as series: no selection means everything is
  // relevant, otherwise only the selected categories are
  const isCategoryRelevant = (value: string) =>
    selectedCategories.length === 0 || selectedCategories.includes(value);

  return { chartData, relevantSeries, isCategoryRelevant };
}
