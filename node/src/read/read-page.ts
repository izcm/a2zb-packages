import type {
  FindPageQuery,
  ResourceMap,
  ResourceName,
  Readers,
} from "@a2zb/types";

import { DEFAULT_PAGE_QUERY } from "./default-page-query.js";

export const makeReadPage = <RMap extends ResourceMap>(
  readers: Readers<RMap>,
) =>
  async function readPage<R extends ResourceName<RMap>>(
    resource: R,
    pageQuery: Partial<FindPageQuery> = {},
  ) {
    return readers[resource].findPage({ ...DEFAULT_PAGE_QUERY, ...pageQuery });
  };
