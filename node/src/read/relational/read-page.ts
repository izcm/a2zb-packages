import type {
  FindPageQuery,
  RawIncludes,
  RelationalReaders,
  ResourceMap,
  ResourceName,
} from "@a2zb/types";

import { DEFAULT_PAGE_QUERY } from "../default-page-query.js";

export const makeRelationalReadPage = <RMap extends ResourceMap>(
  readers: RelationalReaders<RMap>,
) =>
  async function readPage<R extends ResourceName<RMap>>(
    resource: R,
    pageQuery: Partial<FindPageQuery> = {},
    includes: RawIncludes = {},
  ) {
    return readers[resource].findPage(
      { ...DEFAULT_PAGE_QUERY, ...pageQuery },
      includes,
    );
  };
