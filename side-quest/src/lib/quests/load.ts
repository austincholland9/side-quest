import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { QuestSize } from "@/lib/game/rules";
import type { QuestKind, QuestType } from "./catalog";

export type QuestRow = {
  id: string;
  host_id: string;
  kind: QuestKind;
  title: string;
  details: string;
  type: QuestType;
  size: QuestSize;
  hearts: number | null;
  lat: number | null;
  lng: number | null;
  place_label: string | null;
  starts_at: string | null;
  status: "active" | "cancelled" | "rewarded";
};

export type MemberRow = { user_id: string; status: "invited" | "accepted" | "done" | "rewarded" | "passed" };
export type PersonRow = { id: string; name: string; photo_url: string | null };

export type QuestView = {
  quest: QuestRow;
  host: PersonRow;
  members: Array<MemberRow & { person: PersonRow }>;
};

/** Loads a quest with its host and members. Row level security decides who can see it. */
export async function loadQuest(supabase: SupabaseClient, id: string): Promise<QuestView | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;

  const { data: quest } = await supabase
    .from("quests")
    .select("id, host_id, kind, title, details, type, size, hearts, lat, lng, place_label, starts_at, status")
    .eq("id", id)
    .maybeSingle<QuestRow>();
  if (!quest) return null;

  const { data: members } = await supabase
    .from("quest_members")
    .select("user_id, status")
    .eq("quest_id", id)
    .order("created_at")
    .returns<MemberRow[]>();

  const ids = [quest.host_id, ...(members ?? []).map((m) => m.user_id)];
  const { data: people } = await supabase.from("profiles").select("id, name, photo_url").in("id", ids).returns<PersonRow[]>();
  const byId = new Map((people ?? []).map((p) => [p.id, p]));
  const fallback = (uid: string): PersonRow => ({ id: uid, name: "", photo_url: null });

  return {
    quest,
    host: byId.get(quest.host_id) ?? fallback(quest.host_id),
    members: (members ?? []).map((m) => ({ ...m, person: byId.get(m.user_id) ?? fallback(m.user_id) })),
  };
}
