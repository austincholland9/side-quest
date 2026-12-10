import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuestScreen } from "@/components/quest/QuestScreen";
import { APP_NAME } from "@/config/app";
import { requireUser } from "@/lib/auth/session";
import { getRequestOrigin } from "@/lib/request-origin";
import { loadQuest } from "@/lib/quests/load";

// Never put the quest title or place in link previews.
export const metadata: Metadata = { title: `Quest · ${APP_NAME}`, robots: { index: false, follow: false } };

async function Quest({ params, searchParams }: PageProps<"/q/[id]">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const { supabase, userId } = await requireUser(`/q/${id}`);
  const view = await loadQuest(supabase, id);
  if (!view) notFound();

  let shareUrl: string | null = null;
  if (view.quest.host_id === userId && view.quest.kind !== "solo") {
    const { data: token } = await supabase.rpc("quest_invite_token", { p_quest_id: id });
    if (typeof token === "string") shareUrl = `${await getRequestOrigin()}/i/${token}`;
  }

  return <QuestScreen view={view} viewerId={userId} shareUrl={shareUrl} justSent={query.sent === "1"} />;
}

export default function QuestPage(props: PageProps<"/q/[id]">) {
  return (
    <Suspense fallback={<div className="city-backdrop flex-1" aria-busy />}>
      <Quest {...props} />
    </Suspense>
  );
}
