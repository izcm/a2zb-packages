# @a2zb/features

Reusable app features. Always import a feature by its subpath, for example
`@a2zb/features/filtering/react`. There is no root import (`@a2zb/features`
on its own doesn't work), so an app only loads the features it uses.

## Dependencies

Always installed: `@a2zb/types` and `@a2zb/lib` (small, plain TypeScript).

Everything else is an optional peer. Install it yourself, only for the subpaths you use:

| subpath | install yourself |
|---|---|
| `notifications`, `notifications/server`, `filtering`, `dashboard` | nothing |
| `notifications/postgres` | `@a2zb/postgres`, `drizzle-orm` (and `pg`) |
| `notifications/react` | `react`, `@tanstack/react-query` |
| `filtering/react` | `react` |

## Dashboard

| I want to | Use |
|---|---|
| Get the rows of a table, and what is selected | `buildDimensionBreakdown` |
| Turn those rows into labels and numbers to show | `getTableRows` |
| Select or deselect a table row, also `Others` | `toggleRow` |
| Select or deselect a legend item or a bar | `toggleValue` |
