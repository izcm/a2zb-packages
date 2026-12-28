# @a2zb/features

Reusable app features. Always import a feature by its subpath, for example
`@a2zb/features/filtering/react`. There is no root import (`@a2zb/features`
on its own doesn't work), so an app only loads the features it uses.

## Folders

| Folder                                    | What it is                                                   | Examples                                      |
| ----------------------------------------- | ------------------------------------------------------------ | --------------------------------------------- |
| [`dashboard/`](./src/dashboard/README.md) | Tables and charts that show the same items and share filters | `buildDimensionBreakdown`, `toggleRow`        |
| [`filtering/`](./src/filtering/README.md) | Filtering a list by what the user has selected               | `useFilters`, `applyFilters`                  |
| `notifications/`                          | Sending notifications, and storing and showing their status  | `makeNotificationActions`, `useNotifications` |

## Dependencies

Always installed: `@a2zb/types` and `@a2zb/lib` (small, plain TypeScript).

Everything else is an optional peer. Install it yourself, only for the subpaths you use:

| subpath | install yourself |
|---|---|
| `notifications`, `notifications/server`, `filtering`, `dashboard` | nothing |
| `notifications/postgres` | `@a2zb/postgres`, `drizzle-orm` (and `pg`) |
| `notifications/react` | `react`, `@tanstack/react-query` |
| `filtering/react` | `react` |
