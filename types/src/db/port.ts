import type { Page, HttpPageQuery, FindPageQuery, RawIncludes } from "./page.js";

export interface ByKey<TEntity, TKey> {
  findByKey(key: TKey): Promise<TEntity | null>;
  findByKeys(keys: TKey[]): Promise<TEntity[]>;
}

export interface Pageable<TEntity extends object> {
  findPage(args: HttpPageQuery): Promise<Page<TEntity>>;
}

export interface Countable {
  count(args?: Pick<HttpPageQuery, "filters">): Promise<number>;
}

export interface Updatable<TEntity, TKey> {
  update(key: TKey, fields: Partial<TEntity>): Promise<void>;
}

export type Extensible<TEntity> = TEntity & Record<string, unknown>;

// DB-agnostic port for a resource read alongside its relations –
// `includes` describes which related resources to attach using
// the shared `RawIncludes` shape; translating that into a concrete ORM's
// query config is the implementation's job (see @a2zb/postgres/relational).

// ! IMPORTANT AND SHOULD BE FIXED ASAP !
// todo: would be lovely to define the return type with recursively attached
// related objects — Parent attaches Child attaches GrandChild
export interface RelationalReadPort<TEntity extends object> {
  findOne(
    filters: Record<string, unknown>,
    includes: RawIncludes,
  ): Promise<Extensible<TEntity> | undefined>;

  findPage(
    query: FindPageQuery,
    includes: RawIncludes,
  ): Promise<Page<Extensible<TEntity>>>;
}
