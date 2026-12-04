import type { ByKey, Countable, Pageable, RelationalReadPort } from "../db/port.js";
import type {
  ResourceKey,
  ResourceMap,
  ResourceName,
  ResourceType,
} from "./resource.js";

// --- flat readers ---

export type Reader<
  RMap extends ResourceMap,
  R extends ResourceName<RMap>,
  TKey,
> = ByKey<ResourceType<RMap, R>, TKey> &
  Pageable<ResourceType<RMap, R>> &
  Countable;

export type Readers<RMap extends ResourceMap> = {
  [R in ResourceName<RMap>]: Reader<RMap, R, ResourceKey<RMap, R>>;
};

// all read repos that implement the `ByKey` interface can be read
export type ByIdReaders<RMap extends ResourceMap> = {
  [R in ResourceName<RMap>]: ByKey<ResourceType<RMap, R>, ResourceKey<RMap, R>>;
};

// --- relational readers ---

export type RelationalReader<
  RMap extends ResourceMap,
  R extends ResourceName<RMap>,
> = RelationalReadPort<ResourceType<RMap, R>>;

export type RelationalReaders<RMap extends ResourceMap> = {
  [R in ResourceName<RMap>]: RelationalReader<RMap, R>;
};
