import Image from "next/image";
import { initialOf } from "@/lib/profile/schema";
import { cn } from "./cn";

type AvatarProps = { name: string; photoUrl?: string | null; size?: number; className?: string };

/** Square pink tile with a photo, or the person's initial. */
export function Avatar({ name, photoUrl, size = 48, className }: AvatarProps) {
  return (
    <span
      className={cn("relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-pink-soft font-display text-panel-deep", className)}
      style={{ width: size, height: size, fontSize: size * 0.5 }}
      aria-hidden
    >
      {photoUrl ? (
        <Image src={photoUrl} alt="" fill sizes={`${size}px`} className="object-cover" />
      ) : (
        initialOf(name)
      )}
    </span>
  );
}
