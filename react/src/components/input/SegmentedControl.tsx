import type { ComponentProps, ReactNode } from "react";

export type SegmentedControlOption<T extends string> = {
  label: ReactNode;
  value: T;
};

// native <div> attributes (className, aria-label, …) are spread onto the <div>
// around the buttons. The active button has aria-pressed="true"
type Props<T extends string> = Omit<
  ComponentProps<"div">,
  "onChange" | "children"
> & {
  value: T;
  onChange: (value: T) => void;
  options: readonly SegmentedControlOption<T>[];
};

export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  ...props
}: Props<T>) {
  return (
    <div role="group" {...props}>
      {options.map((option) => {
        const active = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
