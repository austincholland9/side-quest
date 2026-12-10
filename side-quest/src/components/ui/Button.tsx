import type { ComponentProps } from "react";
import { cn } from "./cn";

type ButtonVariant = "primary" | "outline" | "ghost";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-pink text-panel-deep hover:bg-pink-soft",
  outline: "border border-field-line bg-transparent text-ink hover:border-pink",
  ghost: "bg-transparent text-ink-muted hover:text-ink",
};

export function buttonClasses(variant: ButtonVariant = "primary", className?: string) {
  return cn(
    "inline-flex min-h-tap items-center justify-center gap-2 px-5 font-display text-lg",
    "transition-colors disabled:cursor-not-allowed disabled:opacity-50",
    variants[variant],
    className,
  );
}

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant };

export function Button({ variant, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, className)} {...props} />;
}
