import type {
  ByIdReaders,
  ResourceKey,
  ResourceMap,
  ResourceName,
  ResourceType,
} from "@a2zb/types";

export const makeReadKeyed = <RMap extends ResourceMap>(
  readers: ByIdReaders<RMap>,
) => {
  async function readByKey<R extends ResourceName<RMap>>(
    resource: R,
    key: ResourceKey<RMap, R>,
  ): Promise<ResourceType<RMap, R> | null> {
    return readers[resource].findByKey(key);
  }

  async function readByKeys<R extends ResourceName<RMap>>(
    resource: R,
    keys: ResourceKey<RMap, R>[],
  ): Promise<ResourceType<RMap, R>[]> {
    return readers[resource].findByKeys(keys);
  }

  return { readByKey, readByKeys };
};
