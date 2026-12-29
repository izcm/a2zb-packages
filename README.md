# a2zb-packages

Shared `@a2zb/*` packages.

## Folders

| Folder                              | What it is                                                  | Examples                                 |
| ----------------------------------- | ----------------------------------------------------------- | ---------------------------------------- |
| `abis/`                             | Compiled contract ABIs, see [below](#abis)                  | `OrderEngine.json`                       |
| `blockchain/`                       | Reading and writing contracts with viem and wagmi           | `readERC721Contract`, `useSimpleWrite`   |
| [`features/`](./features/README.md) | Reusable app features                                       | `useFilters`, `buildDimensionBreakdown`  |
| `lib/`                              | Small helpers in plain TypeScript                           | `aggregateBy`, `capitalize`, `fetchJSON` |
| `mongo/`                            | Reading and writing MongoDB, with filters and pagination    | `makeReadRepo`, `buildMongoFilters`      |
| `next/`                             | Components and server helpers for Next.js                   | `GalleryItem`, `setSessionCookie`        |
| `node/`                             | Server helpers, eg login, email and rate limiting           | `makeOidcLogin`, `makeRateLimiter`       |
| `postgres/`                         | Reading and writing Postgres with Drizzle                   | `makeReadRepo`, `buildPgConditions`      |
| [`react/`](./react/README.md)       | React components and hooks                                  | `Dropdown`, `KPI`, `useTheme`            |
| `styles/`                           | CSS theme and classes                                       | `theme.css`, `btn`                       |
| `svg/`                              | Layout and path helpers for SVG drawings                    | `radialLayout`, `arcPath`                |
| `types/`                            | TypeScript types shared by the other packages               | `Pageable`, `AuthSession`                |
| `zod/`                              | Zod schemas for query params                                | `pageQueryBase`, `findOneQuery`          |

## abis/

### Source of truth

- `abis/dmrkt/`: contract code lives in repository `nft-marketplace-engines`.

### Do not edit

Files in `abis/` are overwritten by CI pipelines. Changes should be made at the source (contracts repo) and allowed to sync automatically.
