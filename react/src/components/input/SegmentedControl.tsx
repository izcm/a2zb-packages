import type { ComponentProps, ReactNode } from "react";

export type SegmentedControlOption<T extends string> = {
  label: ReactNode;
  value: T;
};

type Props<T extends string> = {
  value: T;
  onChange: (value: T) => void;
  options: readonly SegmentedControlOption<T>[];
  buttonClassName?: (active: boolean) => string;

  buttonProps?: Omit<
    ComponentProps<"button">,
    "onClick" | "children" | "className"
  >;
};

export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  buttonClassName,
  buttonProps,
}: Props<T>) {
  return (
    <>
      {options.map((option) => {
        const active = option.value === value;

        return (
          <button
            {...buttonProps}
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={buttonClassName?.(active)}
          >
            {option.label}
          </button>
        );
      })}
    </>
  );
}
