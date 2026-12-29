import { InteractiveBarChart } from "@/blocks/dashboard/charts/InteractiveBarChart.js";
import { KPI } from "@/blocks/dashboard/kpi/index.js";
import { Panel, PanelHeader } from "@/blocks/dashboard/panel/index.js";
import { Table } from "@/blocks/dashboard/table/index.js";

type Orders = { sent: number; returned: number };

// made-up orders. both lists add up to the same totals
const MONTHS: (Orders & { month: string })[] = [
  { month: "Jan", sent: 12, returned: 3 },
  { month: "Feb", sent: 18, returned: 5 },
  { month: "Mar", sent: 15, returned: 2 },
  { month: "Apr", sent: 24, returned: 6 },
];

const CITIES: { id: string; label: string; stats: Orders }[] = [
  { id: "oslo", label: "Oslo", stats: { sent: 31, returned: 7 } },
  { id: "bergen", label: "Bergen", stats: { sent: 22, returned: 5 } },
  { id: "trondheim", label: "Trondheim", stats: { sent: 16, returned: 4 } },
];

const total = (key: keyof Orders) =>
  MONTHS.reduce((sum, month) => sum + month[key], 0);

// the page inside the picture: ordinary HTML, it fills its parent.
// no md: or other screen size classes here, they follow the browser window
// and not the picture
function Dashboard() {
  return (
    <div className="flex h-full flex-col gap-4 bg-ground p-6 text-fg">
      <h1 className="text-2xl font-semibold">Orders</h1>

      <div className="grid grid-cols-3 gap-4">
        <Panel className="panel">
          <KPI className="kpi" label="Sent" value={total("sent")} tone="safe" />
        </Panel>
        <Panel className="panel">
          <KPI
            className="kpi"
            label="Returned"
            value={total("returned")}
            tone="caution"
          />
        </Panel>
        <Panel className="panel">
          <KPI className="kpi" label="Lost" value={0} tone="empty" />
        </Panel>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-2 gap-4">
        <Panel className="panel">
          <PanelHeader className="panel-header" heading="Per month" />
          <div className="min-h-0 flex-1">
            <InteractiveBarChart
              rows={MONTHS}
              filteredRows={MONTHS}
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
        </Panel>

        <Panel className="panel">
          <PanelHeader className="panel-header" heading="Per city" />
          <Table
            className="data-table w-full"
            rows={CITIES}
            headers={["City", "Sent", "Returned"].map((label) => (
              <th key={label}>{label}</th>
            ))}
            selectedIds={[]}
            createEmpty={() => ({ sent: 0, returned: 0 })}
            getCells={(stats) => [stats.sent, stats.returned]}
          />
        </Panel>
      </div>
    </div>
  );
}

// a picture of a dashboard with made-up orders. the page inside is always
// 1000 x 640, and the viewBox scales it to the width it gets
export function DashboardIllustration() {
  const viewboxWidth = 1000;
  const viewboxHeight = 640;

  return (
    <svg
      viewBox={`0 0 ${viewboxWidth} ${viewboxHeight}`}
      role="img"
      aria-label="A dashboard with KPIs, a bar chart and a table"
    >
      <foreignObject width={viewboxWidth} height={viewboxHeight}>
        {/* inert: no clicks, hover or tab focus, it's only a picture */}
        <div inert style={{ height: "100%" }}>
          <Dashboard />
        </div>
      </foreignObject>
    </svg>
  );
}
