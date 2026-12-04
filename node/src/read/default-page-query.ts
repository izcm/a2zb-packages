import type { FindPageQuery } from "@a2zb/types";

// Shared across the flat and relational readers — every table gets
// `createdAt` from @a2zb/postgres's `timestampColumns`, so it's a safe default.
export const DEFAULT_PAGE_QUERY: FindPageQuery = {
  limit: 25,
  sortField: "createdAt",
  sortDir: "desc",
};
