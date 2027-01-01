import { useState } from "react";

/**
 * Keeps the text of a search box, and finds the options that match it.
 *
 * An option matches when any word in its label starts with the search text:
 * "e" matches "erik" and "issi engel", but not "irek". When the search text is
 * empty, every option matches.
 *
 * @param options - the options to search in
 * @param getLabel - returns the text to search in for one option
 * @example
 * const { search, setSearch, results } = useSearch(users, (user) => user.name);
 *
 * <input value={search} onChange={(e) => setSearch(e.currentTarget.value)} />
 * <ul>{results.map(…)}</ul>
 */
export function useSearch<T>(options: T[], getLabel: (option: T) => string) {
  const [search, setSearch] = useState("");

  const query = search.toLowerCase();

  const results = query
    ? options.filter((option) =>
        getLabel(option)
          .toLowerCase()
          .split(/\s+/)
          .some((word) => word.startsWith(query)),
      )
    : options;

  return { search, setSearch, results };
}
