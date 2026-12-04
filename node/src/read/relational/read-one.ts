import type {
  RawIncludes,
  RelationalReaders,
  ResourceMap,
  ResourceName,
} from "@a2zb/types";

export const makeRelationalReadOne = <RMap extends ResourceMap>(
  readers: RelationalReaders<RMap>,
) =>
  async function readOne<R extends ResourceName<RMap>>(
    resource: R,
    filters: Record<string, unknown>,
    includes: RawIncludes = {},
  ) {
    return readers[resource].findOne(filters, includes);
  };
