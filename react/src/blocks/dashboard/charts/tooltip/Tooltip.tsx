// rendered by recharts, which adds active, payload and label.
// only className and not all <div> attributes: recharts adds many props
// of its own, and those should not end up on the <div>

// unstyled by default, see tooltipClassName in ChartProps
export function Tooltip({
  active,
  payload,
  label,
  formatLabel,
  className,
}: {
  active?: boolean;
  payload?: { value: number; color: string; name: string }[];
  label?: string;
  formatLabel?: (value: string) => string;
  className?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className={className}>
      <span data-slot="label">
        {label && formatLabel ? formatLabel(label) : label}
      </span>
      {payload.map((entry) => (
        <div key={entry.name} data-slot="row">
          {/* an svg, so it shows without any css: it tells which bar is which */}
          <svg
            data-slot="dot"
            width="8"
            height="8"
            viewBox="0 0 8 8"
            aria-hidden
          >
            <circle cx="4" cy="4" r="4" fill={entry.color} />
          </svg>
          <span data-slot="name">{entry.name}:</span>
          <span data-slot="value">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}
