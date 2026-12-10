"use server";

import { redirect } from "next/navigation";
import { safeNextPath } from "@/lib/auth/next-path";
import { requireUser } from "@/lib/auth/session";
import { requireSupabaseEnv } from "@/lib/env";
import { isOwnAvatarUrl, nameSchema } from "@/lib/profile/schema";

export type ProfileState = { error?: string };

export async function saveProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const { supabase, userId } = await requireUser("/onboarding");

  const name = nameSchema.safeParse(formData.get("name"));
  if (!name.success) return { error: name.error.issues[0]?.message };

  const rawPhoto = String(formData.get("photo_url") ?? "");
  const { url } = requireSupabaseEnv();
  if (rawPhoto && !isOwnAvatarUrl(rawPhoto, url, userId)) {
    return { error: "That photo didn't upload. Try again." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ name: name.data, photo_url: rawPhoto || null })
    .eq("id", userId);

  if (error) return { error: "Couldn't save. Try again." };

  redirect(safeNextPath(formData.get("next")));
}
