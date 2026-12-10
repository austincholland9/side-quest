import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

type FieldProps = ComponentProps<"input"> & {
  label: string;
  hint?: ReactNode;
  error?: string;
};

/** Uppercase label over a flat, square input, as in the reference form. */
export function Field({ label, hint, error, id, name, className, ...props }: FieldProps) {
  const inputId = id ?? name;
  const errorId = error ? `${inputId}-error` : undefined;
  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="eyebrow block text-ink">
        {label}
        {hint ? <span className="ml-2 font-sans text-sm font-semibold normal-case tracking-normal text-ink-muted">{hint}</span> : null}
      </label>
      <input
        id={inputId}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        className={cn(
          "block h-12 w-full border border-field-line bg-field px-4 text-ink placeholder:text-ink-muted",
          "focus:border-pink focus:outline-none",
          error && "border-pink",
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={errorId} className="text-sm text-pink-soft">
          {error}
        </p>
      ) : null}
    </div>
  );
}
