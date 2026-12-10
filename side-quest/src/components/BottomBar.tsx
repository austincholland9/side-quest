"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPinned, User, Users } from "lucide-react";
import { cn } from "@/components/ui/cn";

const tabs = [
  { href: "/", label: "Quests", icon: MapPinned },
  { href: "/people", label: "People", icon: Users },
  { href: "/profile", label: "Profile", icon: User },
] as const;

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" || pathname.startsWith("/quests") : pathname.startsWith(href);
}

/** Bottom tabs. Wrap in Suspense; the fallback renders the same bar with no tab marked. */
export function BottomBar() {
  return <BottomBarView pathname={usePathname()} />;
}

export function BottomBarView({ pathname }: { pathname: string | null }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-field-line bg-panel/95 pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto grid h-bar max-w-md grid-cols-3">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = pathname !== null && isActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-full min-h-tap flex-col items-center justify-center gap-0.5 font-display text-sm tracking-[0.08em]",
                  active ? "text-pink" : "text-ink-muted hover:text-ink",
                )}
              >
                <Icon aria-hidden size={22} strokeWidth={2} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
