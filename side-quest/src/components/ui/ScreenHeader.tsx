import type { ReactNode } from "react";

type ScreenHeaderProps = { eyebrow: string; title: string; children?: ReactNode };

/** Eyebrow, big condensed title and an optional subtitle. */
export function ScreenHeader({ eyebrow, title, children }: ScreenHeaderProps) {
  return (
    <header className="space-y-1">
      <p className="eyebrow text-ink-muted">{eyebrow}</p>
      <h1 className="font-display text-[2.5rem] leading-none">{title}</h1>
      {children ? <p className="pt-1 text-ink-muted">{children}</p> : null}
    </header>
  );
}
