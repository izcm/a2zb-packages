# Dashboard

Components for showing a dashboard: KPIs, tables, charts and panels.

They only show what you give them: they do not fetch, filter or count anything.

## Styling

`KPI`, `Panel`, `PanelHeader` and `Table` have no look of their own. Pass your own class, or use the standard look:

1. Import the CSS in your app, after `@a2zb/styles`:

   ```css
   /* everything */
   @import "@a2zb/react/styles.css";

   /* or only what you use */
   @import "@a2zb/react/blocks/dashboard/kpi/styles.css";
   ```

2. Pass the class, eg `<KPI className="kpi" />`:

| Component     | Class          | File               |
| ------------- | -------------- | ------------------ |
| `KPI`         | `kpi`          | `kpi/styles.css`   |
| `Panel`       | `panel`        | `panel/styles.css` |
| `PanelHeader` | `panel-header` | `panel/styles.css` |
| `Table`       | `data-table`   | `table/styles.css` |

`DashboardIllustration` uses all four classes, so it needs `@a2zb/react/styles.css`.

## Shared concepts

### Words

- **KPI**: one number with a label, eg "Rejected: 3".
- **Panel**: a plain box around one part of a dashboard, eg a KPI, a table or a chart.
- **Tone**: one of six fixed values that classifies how much attention a value requires, from 0 (none) to 3 (highest). See [Tones](#tones).
- **Relevant**: a KPI is relevant unless a filter excludes it. Example: with the filter status = `rejected`, the KPI `rejected` is relevant and the KPI `approved` is not. The consumer sets `relevant={false}` to show "–" instead of eg 0, to make the difference visible.

### Tones

A tone says what a value means, not which color it has. `KPI` only passes it on as `data-tone`: its text looks the same for every tone. The app decides how to show it, eg with a red border on the box around a `critical` KPI.

| Tone       | Attention level | Means                                                                        |
| ---------- | --------------- | ---------------------------------------------------------------------------- |
| `neutral`  | None            | Can't be tied to any of the other tones                                      |
| `safe`     | 0               | Clear to proceed                                                             |
| `advisory` | 1               | Worth noticing                                                               |
| `caution`  | 2               | Should be reviewed                                                           |
| `critical` | 3               | Must be reviewed                                                             |
| `empty`    | None            | Should not take any attention, eg a count of 0 or a KPI that is not relevant |

**`empty` is not the same as `neutral`.** A `neutral` value is worth reading, but can't be tied to any of the other tones. An `empty` value should not take any attention. `empty` is assigned in two cases:

- `zeroSafeTone` returns it when the count is 0 or undefined.
- `KPI` assigns it when `relevant` is `false`. It also shows "–" and sets `data-relevant="false"`.
