import { useState, type ComponentProps, type ReactNode } from "react";

import { cn } from "@/lib/utils/cn.js";
import { EnterIcon } from "@/lib/icons.js";

// native <input> attributes (name, placeholder, ref, …) are spread onto the <input>.
// className goes on the box around it
type Props = Omit<ComponentProps<"input">, "value" | "onSubmit"> & {
  value?: string;
  // called with the text when the user presses Enter
  onSubmit?: (value: string) => void;
  numeric?: boolean;
  submitLabel?: string;
  startIcon?: ReactNode;
};

// internal state is added. then render only happens on submit

export function TextInput({
  value,
  onSubmit,
  numeric,
  submitLabel,
  startIcon,
  className,
  onChange,
  onKeyDown,
  ...props
}: Props) {
  const [internal, setInternal] = useState(value ?? "");
  const [prevValue, setPrevValue] = useState(value);

  // if parent changed value prop - sync internal to match
  if (prevValue !== value) {
    setPrevValue(value);
    setInternal(value ?? "");
  }

  return (
    <div className={cn("flex", className)}>
      {startIcon && (
        <span data-slot="start-icon" className="shrink-0" aria-hidden="true">
          {startIcon}
        </span>
      )}

      <input
        {...props}
        className="min-w-0 flex-1"
        value={internal}
        onChange={(e) => {
          const value = numeric
            ? e.currentTarget.value.replace(/[^0-9.]/g, "")
            : e.currentTarget.value;

          setInternal(value);
          e.target.value = value;
          onChange?.(e);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onSubmit?.(internal);
          } else if (e.key === "Escape") {
            setInternal("");
          }

          onKeyDown?.(e);
        }}
      />

      {internal !== (value ?? "") && submitLabel && (
        <span data-slot="submit-label" className="shrink-0">
          <EnterIcon size={14} aria-hidden="true" />
          {submitLabel}
        </span>
      )}
    </div>
  );
}
