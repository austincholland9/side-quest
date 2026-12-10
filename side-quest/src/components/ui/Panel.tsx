import type { ComponentProps } from "react";
import { cn } from "./cn";

type PanelProps = ComponentProps<"section"> & {
  /** "card" floats over the map; "form" fills the screen. */
  variant?: "card" | "form";
  /** Pink top border, as on the quest card. */
  accent?: boolean;
};

export function Panel({
  variant = "card",
  accent = false,
  className,
  ...props
}: PanelProps) {
  return (
    <section
      className={cn(
        "relative text-ink",
        variant === "card" ? "bg-card/95 shadow-[0_8px_24px_rgb(0_0_0/0.25)]" : "bg-panel",
        accent && "border-t-4 border-pink",
        className,
      )}
      {...props}
    />
  );
}
