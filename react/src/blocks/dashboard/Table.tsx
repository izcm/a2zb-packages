import { type ComponentProps, type ReactElement, type ReactNode } from "react";

type TableRow<T> = {
  id: string;
  label: ReactNode;
  stats: T | undefined;
};

// column relevance — separate from row selection (selectedIds). Empty/omitted
// means everything is relevant; otherwise a key (or any of several keys) is
// relevant only if it's in this list. Purely a helper handed to getCells —
// Table doesn't know what the keys mean or how to render "not relevant".
type IsRelevant = (keys: string | string[]) => boolean;

// native <table> attributes (aria-label, id, …) are spread onto the <table>
type TableProps<T> = Omit<ComponentProps<"table">, "children"> & {
  rows: TableRow<T>[];
  // real <th> elements, not plain nodes — lets a caller set width/className
  // per column, and lets Table itself reuse that className on the matching
  // <td> (see headerClassNames below), without inspecting an opaque node.
  headers: ReactElement<{ className?: string }>[];
  selectedIds: string[];
  relevantColumns?: string[];
  createEmpty: () => T;
  getCells: (stats: T, isRelevant: IsRelevant) => ReactNode[];
  onRowClick?: (row: TableRow<T>) => void;
};

// plain <th> per label, no className — for callers that don't need
// per-column width/styling control and just want the labels rendered.
export function defaultHeaders(labels: string[]): ReactNode[] {
  return labels.map((label) => <th key={label}>{label}</th>);
}

// remember: to hide cells pass (here third)
// classname: "[&_tr>*:nth-child(3)]:hidden md:[&_tr>*:nth-child(3)]:table-cell"

// unstyled by default — pass className="data-table" (from @a2zb/styles) for the standard look
export function Table<T>({
  rows,
  headers,
  getCells,
  selectedIds,
  relevantColumns,
  createEmpty,
  onRowClick,
  className,
  ...props
}: TableProps<T>) {
  const hasSelection = selectedIds.length > 0;

  const isRelevant: IsRelevant = (keys) =>
    !relevantColumns ||
    relevantColumns.length === 0 ||
    (Array.isArray(keys) ? keys : [keys]).some((key) =>
      relevantColumns.includes(key),
    );
  return (
    <table {...props} className={className}>
      <thead>
        <tr>
          {/* passing headers as react node so we easier can set width on columns */}
          {headers}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const selected = selectedIds.includes(row.id);
          const active = !hasSelection || selected;

          // Missing stats can mean two things when there is a selection:
          // - row is not selected → show "—"
          // - row is selected, but other filters removed all its items before aggregation
          //   → the aggregated row doesn't exist, so create() provides its empty state
          const stats = active ? (row.stats ?? createEmpty()) : undefined;

          const cells = stats
            ? getCells(stats, isRelevant)
            : // asssumes first header is the row label
              headers.slice(1).map((_, i) => (
                <span key={i} data-empty>
                  —
                </span>
              ));

          return (
            <tr
              key={row.id}
              onClick={() => onRowClick?.(row)}
              data-clickable={onRowClick ? true : undefined}
              data-selected={selected || undefined}
              data-dimmed={!active || undefined}
            >
              <td>{row.label}</td>
              {cells.map((cell, i) => (
                <td key={i}>{cell}</td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
