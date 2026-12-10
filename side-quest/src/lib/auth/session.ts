import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Profile = { id: string; name: string; photo_url: string | null };

/** The signed-in person's id, or null. Verifies the session token. */
export async function getUserId(): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims?.sub ?? null;
}

/** The signed-in person's id and a Supabase client, or a redirect to sign in. */
export async function requireUser(nextPath = "/") {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return { supabase, userId };
}

export async function getMyProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return null;
  const { data } = await supabase
    .from("profiles")
    .select("id, name, photo_url")
    .eq("id", userId)
    .maybeSingle<Profile>();
  return data ?? null;
}
