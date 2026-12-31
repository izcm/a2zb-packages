# Dashboard

Components for showing a dashboard: KPIs, tables, charts and panels.

They only show what you give them: they do not fetch, filter or count anything.

## Styling

`KPI`, `Panel`, `PanelHeader`, `Table` and `Legend` have no look of their own. Pass your own class, or use the standard look:

1. Import the CSS in your app, after `@a2zb/styles`:

   ```css
   /* everything */
   @import "@a2zb/react/styles.css";

   /* or only what you use */
   @import "@a2zb/react/blocks/dashboard/kpi/styles.css";
   ```

2. Pass the class, eg `<KPI className="kpi" />`:

| Component     | Class                   | File                        |
| ------------- | ----------------------- | --------------------------- |
| `KPI`         | `kpi`                   | `kpi/styles.css`            |
| `Panel`       | `panel`                 | `panel/styles.css`          |
| `PanelHeader` | `panel-header`          | `panel/styles.css`          |
| `Table`       | `data-table`            | `table/styles.css`          |
| `Legend`      | `btn chart-legend-item` | `charts/legend/styles.css`  |
| Chart tooltip | `chart-tooltip`         | `charts/tooltip/styles.css` |

- `btn` comes from `@a2zb/styles`.
- `Legend` is a row of buttons. `itemClassName` styles the buttons, `className` styles the row.
- The chart renders its own tooltip, so its class is passed through the chart: `<BarChart tooltipClassName="chart-tooltip" />`.

`DashboardIllustration` uses `kpi`, `panel`, `panel-header` and `data-table`, so it needs `@a2zb/react/styles.css`.

## Keyboard

`Legend` is one Tab stop, however many buttons it has:

| Key                   | Does                                                            |
| --------------------- | --------------------------------------------------------------- |
| Tab, Shift+Tab        | Enters or leaves the legend, back to the button you were last on |
| Arrow keys            | Move between the buttons, without changing the filter           |
| Home, End             | Move to the first or last button                                |
| Enter, Space          | Toggle the button                                               |

## Shared concepts

### Words

- **KPI**: one number with a label, eg "Rejected: 3".
- **Panel**: a plain box around one part of a dashboard, eg a KPI, a table or a chart.
- **Tone**: one of six fixed values that classifies how much attention a value requires, from 0 (none) to 3 (highest). Optional, no component uses it. See [Tones](#tones).
- **Relevant**: a KPI is relevant unless a filter excludes it. Example: with the filter status = `rejected`, the KPI `rejected` is relevant and the KPI `approved` is not. The consumer sets `relevant={false}` to show "–" instead of eg 0, to make the difference visible.

### Tones

Optional, for dashboards that show how much attention a value requires. A tone says what a value means, not which color it has. No component uses tones: the app sets `data-tone` on its own element, and decides how to show it.

```tsx
<Panel className="panel status-card" data-tone="critical">
  <KPI className="kpi" label="Rejected" value={3} />
</Panel>
```

```css
/* in the app */
.status-card[data-tone="critical"] {
  border-color: var(--critical);
}
```

| Tone       | Attention level | Means                                                                        |
| ---------- | --------------- | ---------------------------------------------------------------------------- |
| `neutral`  | None            | Can't be tied to any of the other tones                                      |
| `safe`     | 0               | Clear to proceed                                                             |
| `advisory` | 1               | Worth noticing                                                               |
| `caution`  | 2               | Should be reviewed                                                           |
| `critical` | 3               | Must be reviewed                                                             |
| `empty`    | None            | Should not take any attention, eg a count of 0 or a KPI that is not relevant |

**`empty` is not the same as `neutral`.** A `neutral` value is worth reading, but can't be tied to any of the other tones. An `empty` value should not take any attention. Use `empty` in two cases:

- The count is 0 or undefined. `zeroSafeTone` returns `empty` for you.
- The KPI is not relevant. The app sets this one itself.
