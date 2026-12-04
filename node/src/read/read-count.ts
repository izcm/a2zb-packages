import type {
  HttpPageQuery,
  ResourceMap,
  ResourceName,
  Readers,
} from "@a2zb/types";

export const makeReadCount = <RMap extends ResourceMap>(
  readers: Readers<RMap>,
) =>
  async function readCount<R extends ResourceName<RMap>>(
    resource: R,
    args?: Pick<HttpPageQuery, "filters">,
  ) {
    return readers[resource].count(args);
  };
