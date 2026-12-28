import type { ComponentProps } from "react";

// the box around one part of a dashboard, eg a table or a chart
// native <section> attributes (aria-labelledby, data-testid, …) are passed on

// unstyled by default — pass className="panel" (from @a2zb/styles) for the standard look
export function Panel(props: ComponentProps<"section">) {
  return <section {...props} />;
}
