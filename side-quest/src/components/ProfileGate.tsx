import type { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getMyProfile } from "@/lib/auth/session";
import { readSupabaseEnv } from "@/lib/env";
import { PATHNAME_HEADER } from "@/lib/pathname-header";

/** Sends people without a name to set up their profile first. */
export async function ProfileGate({ children }: { children: ReactNode }) {
  if (!readSupabaseEnv()) return children;
  const [profile, h] = await Promise.all([getMyProfile(), headers()]);
  if (!profile?.name) {
    const here = h.get(PATHNAME_HEADER) ?? "/";
    redirect(`/onboarding?next=${encodeURIComponent(here)}`);
  }
  return children;
}
