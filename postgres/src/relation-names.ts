// NOT USED — kept for reference only.
//
// Too restrictive for practical use: it forces every relation name to equal
// its resource name (or the singular of it), so you can't have two relations
// to the same resource under different roles (eg. an "employee" relation and
// a "driver" relation that both point at employees).

type RelationName<TResourceNames extends string> =
  | TResourceNames
  | (TResourceNames extends `${infer Singular}s` ? Singular : never);

export const restrictRelationNames =
  <TResourceNames extends string>() =>
  // keys that may or may not be valid = keys of T
  // keys that ARE valid are members of RelationName<TResourceNames>
  // exclude those valid keys from keyof T so we're only left with the invalid keys
  // then force those invalid f....g keys to be of type `never`
  <T extends Partial<Record<RelationName<TResourceNames>, unknown>>>(
    relations: T &
      Record<Exclude<keyof T, RelationName<TResourceNames>>, never>,
  ) =>
    relations;
