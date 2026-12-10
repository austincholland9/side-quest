import { Suspense } from "react";
import type { Metadata } from "next";
import { QuestForm, type Person } from "@/components/quest-form/QuestForm";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { APP_NAME } from "@/config/app";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: `New quest · ${APP_NAME}` };

type ConnectionRow = { user_a: string; user_b: string };

async function NewQuest({ searchParams }: { searchParams: PageProps<"/quests/new">["searchParams"] }) {
  const { supabase, userId } = await requireUser("/quests/new");
  const [params, { data: connections }] = await Promise.all([
    searchParams,
    supabase.from("connections").select("user_a, user_b").eq("status", "active").returns<ConnectionRow[]>(),
  ]);
  const ids = (connections ?? []).map((c) => (c.user_a === userId ? c.user_b : c.user_a));
  const { data: people } = ids.length
    ? await supabase.from("profiles").select("id, name, photo_url").in("id", ids).order("name").returns<Person[]>()
    : { data: [] as Person[] };

  const forId = typeof params.for === "string" && ids.includes(params.for) ? params.for : undefined;
  return <QuestForm people={people ?? []} initialPersonId={forId} />;
}

export default function NewQuestPage(props: PageProps<"/quests/new">) {
  return (
    <div className="flex-1 space-y-7 bg-panel px-4 pt-[calc(env(safe-area-inset-top)+24px)]">
      <ScreenHeader eyebrow="Quest drop" title="New quest">
        Write the mission, drop a pin, and share it.
      </ScreenHeader>
      <Suspense>
        <NewQuest searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
