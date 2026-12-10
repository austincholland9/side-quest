"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { fieldErrors, questInputSchema } from "@/lib/quests/schema";

export type NewQuestState = { errors?: Partial<Record<string, string>> };

export async function createQuest(_prev: NewQuestState, formData: FormData): Promise<NewQuestState> {
  const { supabase } = await requireUser("/quests/new");

  const parsed = questInputSchema.safeParse({
    kind: formData.get("kind"),
    title: formData.get("title"),
    details: formData.get("details") ?? "",
    type: formData.get("type"),
    size: formData.get("size"),
    hearts: formData.get("hearts"),
    lat: formData.get("lat"),
    lng: formData.get("lng"),
    placeLabel: formData.get("placeLabel"),
    startsAt: formData.get("startsAt"),
    memberIds: formData.getAll("memberIds"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const q = parsed.data;

  const { data, error } = await supabase
    .rpc("create_quest", {
      p_kind: q.kind,
      p_title: q.title,
      p_details: q.details,
      p_type: q.type,
      p_size: q.size,
      p_hearts: q.hearts,
      p_lat: q.lat,
      p_lng: q.lng,
      p_place_label: q.placeLabel,
      p_starts_at: q.startsAt,
      p_member_ids: q.memberIds,
    })
    .single<{ quest_id: string; invite_token: string | null }>();

  if (error || !data) {
    const notConnected = error?.code === "42501";
    return {
      errors: {
        form: notConnected
          ? "One of those people isn't connected to you anymore. Pick again."
          : "Couldn't save the quest. Try again.",
      },
    };
  }

  redirect(`/q/${data.quest_id}?sent=1`);
}
