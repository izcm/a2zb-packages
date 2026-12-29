import type { ComponentProps, ReactNode } from "react";

// native <div> attributes (className, data-testid, …) are spread onto the <div>
type Props = Omit<ComponentProps<"div">, "children"> & {
  heading: ReactNode;
  subtitle?: ReactNode;
  // e.g. a "View all" link or "Clear filter" button — optional,
  // "panel-header" puts it on the right
  action?: ReactNode;
  // id on the <h2>, so e.g. a table can use it via aria-labelledby
  headingId?: string;
};

// unstyled by default — pass className="panel-header" (from ./styles.css) for the standard look
export function PanelHeader({
  heading,
  subtitle,
  action,
  headingId,
  ...props
}: Props) {
  return (
    <div {...props}>
      <div>
        <h2 id={headingId} data-slot="heading">
          {heading}
        </h2>
        {subtitle && <span data-slot="subtitle">{subtitle}</span>}
      </div>

      {action}
    </div>
  );
}
