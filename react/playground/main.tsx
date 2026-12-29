import { useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";

import { KPI, Panel, PanelHeader, Table } from "@/index.js";
import {
  InteractiveBarChart,
  Legend,
} from "@/blocks/dashboard/charts/index.js";

import { DashboardIllustration } from "../src/illustrations/dashboard/index.js";

// dummy data

const MONTHS = [
  { month: "Jan", sent: 12, returned: 3 },
  { month: "Feb", sent: 18, returned: 5 },
  { month: "Mar", sent: 15, returned: 2 },
  { month: "Apr", sent: 24, returned: 6 },
];

const CITIES = [
  { id: "oslo", label: "Oslo", stats: { sent: 31, returned: 7 } },
  { id: "bergen", label: "Bergen", stats: { sent: 22, returned: 5 } },
  { id: "trondheim", label: "Trondheim", stats: { sent: 16, returned: 4 } },
];

// one component in the list, with its name above it
function Item({ name, children }: { name: string; children: ReactNode }) {
  return (
    <li className="flex flex-col gap-3">
      <span className="text-xs text-subtle">{name}</span>
      {children}
    </li>
  );
}

function DashboardTab() {
  return (
    <ul className="flex flex-col gap-10">
      <Item name="KPI (no tone)">
        <Panel className="panel">
          <KPI className="kpi" label="Orders sent" value={69} />
        </Panel>
      </Item>

      <Item name="KPI (advisory)">
        {/* KPI has no color of its own, so the panel shows the tone */}
        <Panel className="panel border-advisory/40 bg-advisory/10">
          <KPI className="kpi" label="Orders sent" value={69} tone="advisory" />
        </Panel>
      </Item>

      <Item name="KPI (not relevant)">
        <KPI
          className="kpi"
          label="Returned"
          value={16}
          tone="caution"
          relevant={false}
        />
      </Item>

      <Item name="KPI and a chart in the same Panel">
        <Panel className="panel h-80">
          <KPI className="kpi" label="Orders sent" value={69} tone="safe" />
          <div className="min-h-0 flex-1">
            <InteractiveBarChart
              rows={MONTHS}
              filteredRows={MONTHS}
              dataKey="month"
              series={[
                { key: "sent", label: "Sent", color: "accent", sort: 0 },
              ]}
            />
          </div>
        </Panel>
      </Item>

      <Item name="Table (Oslo selected)">
        <Table
          className="data-table w-full"
          rows={CITIES}
          headers={["City", "Sent", "Returned"].map((label) => (
            <th key={label}>{label}</th>
          ))}
          selectedIds={["oslo"]}
          createEmpty={() => ({ sent: 0, returned: 0 })}
          getCells={(stats) => [stats.sent, stats.returned]}
        />
      </Item>

      <Item name="InteractiveBarChart, with Legend">
        {/* the chart fills its parent, so the parent needs a height */}
        <div className="flex h-80 flex-col">
          <InteractiveBarChart
            rows={MONTHS}
            filteredRows={MONTHS}
            dataKey="month"
            series={[
              { key: "sent", label: "Sent", color: "accent", sort: 0 },
              { key: "returned", label: "Returned", color: "warning", sort: 1 },
            ]}
            legend={({ series, relevantKeys }) => (
              <div className="flex gap-2">
                {series.map((serie) => (
                  <Legend
                    key={serie.key}
                    serie={serie}
                    relevantKeys={relevantKeys}
                    hasSelection={false}
                  />
                ))}
              </div>
            )}
          />
        </div>
      </Item>

      <Item name="PanelHeader">
        <PanelHeader
          className="panel-header"
          heading="Per city"
          subtitle="Orders since January"
          action={
            <button type="button" className="btn">
              View all
            </button>
          }
        />
      </Item>

      <Item name="Panel">
        <Panel className="panel">Anything can go in here</Panel>
      </Item>
    </ul>
  );
}

const TABS = ["Dashboard", "Illustration"];

function Playground() {
  const [tab, setTab] = useState(0);

  return (
    <div className="min-h-screen bg-ground p-10 text-fg">
      <div className="mb-10 flex gap-2">
        {TABS.map((label, i) => (
          <button
            key={label}
            type="button"
            className={i === tab ? "btn btn-primary" : "btn"}
            aria-pressed={i === tab}
            onClick={() => setTab(i)}
          >
            {label}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: 600 }}>
        {tab === 0 && <DashboardTab />}
        {tab === 1 && <DashboardIllustration />}
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Playground />);
