"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { getRequestOrigin } from "@/lib/request-origin";

export type CreateInviteResult = { url: string } | { error: string };

/** Makes a new invite link for the signed-in person. */
export async function createInvite(): Promise<CreateInviteResult> {
  const { supabase } = await requireUser("/people");
  const { data, error } = await supabase.rpc("create_invite");
  if (error || typeof data !== "string") return { error: "Couldn't make a link. Try again." };
  const origin = await getRequestOrigin();
  return { url: `${origin}/i/${data}` };
}

export type AcceptInviteState = { error?: string };

/** Joins from an invite link: connects you with the person who sent it. */
export async function acceptInvite(_prev: AcceptInviteState, formData: FormData): Promise<AcceptInviteState> {
  const token = String(formData.get("token") ?? "");
  const { supabase } = await requireUser(`/i/${token}`);
  const { data, error } = await supabase
    .rpc("accept_invite", { p_token: token })
    .single<{ inviter_id: string; quest_id: string | null }>();
  if (error || !data) return { error: "This link doesn't work anymore. Ask for a new one." };
  redirect(data.quest_id ? `/q/${data.quest_id}` : "/people?joined=1");
}
