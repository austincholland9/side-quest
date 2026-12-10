import type { ComponentProps } from "react";
import { cn } from "./cn";

/** Small pink label, like "NEW QUEST" on the quest card. */
export function Tag({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-block bg-pink px-3 py-1 font-display text-sm tracking-[0.08em] text-panel-deep",
        className,
      )}
      {...props}
    />
  );
}
