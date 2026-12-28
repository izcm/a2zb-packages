import { paddedBox } from "@a2zb/svg";

import { InteractiveBarChart } from "@/blocks/dashboard/charts/InteractiveBarChart.js";

type Row = { month: string; sent: number; returned: number };

const ROWS: Row[] = [
  { month: "Jan", sent: 12, returned: 3 },
  { month: "Feb", sent: 18, returned: 5 },
  { month: "Mar", sent: 15, returned: 2 },
  { month: "Apr", sent: 24, returned: 6 },
];

// a picture of a dashboard: a card with a bar chart of made-up orders
export function DashboardIllustration() {
  const viewboxWidth = 400;
  const viewboxHeight = 300;

  const { unit, ...card } = paddedBox(viewboxWidth, viewboxHeight, 1);

  // the chart sits one unit inside the card
  const chart = paddedBox(card.contentWidth, card.contentHeight, 1, 1, unit);

  return (
    <svg
      viewBox={`0 0 ${viewboxWidth} ${viewboxHeight}`}
      overflow="visible"
      role="img"
      aria-label="A dashboard with a bar chart"
    >
      <g transform={`translate(${card.contentX}, ${card.contentY})`}>
        {/* card */}
        <rect
          width={card.contentWidth}
          height={card.contentHeight}
          rx={unit * 0.5}
          fill="var(--raised)"
          stroke="var(--faint)"
        />

        {/* chart: recharts returns a div, so it needs a foreignObject */}
        <foreignObject
          x={chart.contentX}
          y={chart.contentY}
          width={chart.contentWidth}
          height={chart.contentHeight}
        >
          {/* inert: no clicks, hover or tab focus, it's only a picture */}
          <div inert style={{ height: "100%" }}>
            <InteractiveBarChart
              rows={ROWS}
              filteredRows={ROWS}
              dataKey="month"
              series={[
                { key: "sent", label: "Sent", color: "accent", sort: 0 },
                {
                  key: "returned",
                  label: "Returned",
                  color: "warning",
                  sort: 1,
                },
              ]}
            />
          </div>
        </foreignObject>
      </g>
    </svg>
  );
}
