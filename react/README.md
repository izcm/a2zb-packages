# @a2zb/react

Shared React components.

## Folders

| Folder                              | What it is                                                             | Examples                        |
| ----------------------------------- | ---------------------------------------------------------------------- | ------------------------------- |
| [`blocks/`](./src/blocks/README.md) | Components made for one part of an app, eg a dashboard or a login page | `KPI`, `FilterBar`, `LoginForm` |
| `components/`                       | General components you can use anywhere, grouped by what they do       | `Dropdown`, `Modal`, `Spinner`  |
| `hooks/`                            | React hooks, used by the components and by apps                        | `useTheme`, `useClickOutside`   |
| `illustrations/`                    | Ready-made pictures of a UI, filled with example data                  | `DashboardIllustration`         |
| `lib/`                              | Small helpers. Only `cn` is exported, the rest is internal             | `cn`                            |

Blocks are built from components, and both can use `hooks/` and `lib/`. Components never import from blocks.

**Where does a new component go?** If it only makes sense in one part of an app, put it in `blocks/`. If it would work anywhere, put it in `components/`.
