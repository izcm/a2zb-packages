import { useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";

import { KPI, Panel, PanelHeader, Table, TextInput } from "@/index.js";
import { BarChart, Legend } from "@/blocks/dashboard/charts/index.js";

import { Search } from "@/lib/icons.js";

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

import { FilterBar, FilterChip } from "@/index.js"; // FilterGroup is exported as FilterChip

const VALUES = ["01", "02", "03", "04"].map((id) => ({ id, content: id }));

function FilterGroupDemo() {
  const [checked, setChecked] = useState(["01", "02"]);

  return (
    <FilterChip
      className="filter-group"
      id="city"
      label="city"
      values={VALUES}
      getLabel={(id) => id}
      isChecked={(id) => checked.includes(id)}
      onCheckedChange={(id, on) =>
        setChecked((prev) =>
          on ? [...prev, id] : prev.filter((x) => x !== id),
        )
      }
    />
  );
}

const FILTERS = {
  city: {
    searchable: true,
    options: ["01", "02", "03", "04"].map((id) => ({ id, label: id })),
    renderLabel: (id: string) => id,
  },
  person: {
    searchable: false,
    options: ["05", "06", "07"].map((id) => ({ id, label: id })),
    renderLabel: (id: string) => id,
  },
};

function FilterBarDemo() {
  // the checked values of each filter, eg. { city: ["01", "02"] }
  const [checked, setChecked] = useState<Record<string, string[]>>({
    city: ["01", "02"],
  });

  return (
    <FilterBar
      className="filter-bar"
      filterRegistry={FILTERS}
      // only the filters with something checked
      filterGroups={Object.entries(checked)
        .filter(([, ids]) => ids.length > 0)
        .map(([id, ids]) => ({ id, predicates: ids.map((id) => ({ id })) }))}
      onToggle={(filterId, id) =>
        setChecked((prev) => {
          const ids = prev[filterId] ?? [];
          return {
            ...prev,
            [filterId]: ids.includes(id)
              ? ids.filter((x) => x !== id)
              : [...ids, id],
          };
        })
      }
    />
  );
}

// submitLabel shows while the text is different from value
function SubmitLabelDemo() {
  const [value, setValue] = useState("abc123");

  return (
    <TextInput
      className="input-box"
      aria-label="Text"
      value={value}
      onSubmit={setValue}
      submitLabel="Save"
    />
  );
}

function CoreTab() {
  return (
    <ul className="flex flex-col gap-10">
      <Item name="TextInput as a search box">
        <TextInput
          className="input-box"
          placeholder="Search"
          aria-label="Search"
          startIcon={<Search size={16} />}
        />
      </Item>

      <Item name="TextInput with a submitLabel (type something, then press Enter)">
        <SubmitLabelDemo />
      </Item>

      <Item name="FilterGroup">
        <FilterGroupDemo />
      </Item>

      <Item name="FilterBar">
        <FilterBarDemo />
      </Item>
    </ul>
  );
}

function DashboardTab() {
  return (
    <ul className="flex flex-col gap-10">
      <Item name="KPI">
        <Panel className="panel">
          <KPI className="kpi" label="Orders sent" value={69} />
        </Panel>
      </Item>

      <Item name="KPI in a colored Panel">
        {/* KPI has no color of its own, so the color goes on the panel */}
        <Panel className="panel border-advisory/40 bg-advisory/10">
          <KPI className="kpi" label="Orders sent" value={69} />
        </Panel>
      </Item>

      <Item name="KPI (not relevant)">
        <KPI className="kpi" label="Returned" value={16} relevant={false} />
      </Item>

      <Item name="KPI and a chart in the same Panel">
        <Panel className="panel h-80">
          <KPI className="kpi" label="Orders sent" value={69} />
          <div className="min-h-0 flex-1">
            <BarChart
              rows={MONTHS}
              filteredRows={MONTHS}
              dataKey="month"
              series={[{ key: "sent", label: "Sent", color: "accent" }]}
              tooltipClassName="chart-tooltip"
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

      <Item name="BarChart, with Legend">
        {/* the chart fills its parent, so the parent needs a height */}
        <div className="flex h-80 flex-col">
          <BarChart
            rows={MONTHS}
            filteredRows={MONTHS}
            dataKey="month"
            series={[
              { key: "sent", label: "Sent", color: "accent" },
              { key: "returned", label: "Returned", color: "warning" },
            ]}
            tooltipClassName="chart-tooltip"
            legend={({ series }) => (
              <Legend
                aria-label="Series"
                className="flex gap-2"
                itemClassName="btn chart-legend-item w-full"
                series={series}
                selectedKeys={[]}
              />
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

const TABS = ["Dashboard", "Illustration", "Core"];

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
        {tab === 2 && <CoreTab />}
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Playground />);
