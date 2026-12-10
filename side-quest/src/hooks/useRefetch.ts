"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export const REFETCH_MS = 15_000;

/** Re-renders the page's server data when the app regains focus and every 15 seconds while visible. */
export function useRefetch(intervalMs = REFETCH_MS) {
  const router = useRouter();
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const id = setInterval(refresh, intervalMs);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router, intervalMs]);
}
