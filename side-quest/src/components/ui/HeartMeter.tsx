import { Heart } from "lucide-react";
import { cn } from "./cn";

type HeartMeterProps = {
  /** Filled hearts, 0 to 5. */
  value: number;
  max?: number;
  className?: string;
};

/** Five heart meter used for relationship levels. */
export function HeartMeter({ value, max = 5, className }: HeartMeterProps) {
  const filled = Math.max(0, Math.min(max, Math.floor(value)));
  return (
    <span
      role="img"
      aria-label={`${filled} of ${max} hearts`}
      className={cn("inline-flex gap-1", className)}
    >
      {Array.from({ length: max }, (_, i) => (
        <Heart
          key={i}
          aria-hidden
          size={18}
          strokeWidth={2}
          className={i < filled ? "fill-pink text-pink" : "text-field-line"}
        />
      ))}
    </span>
  );
}
