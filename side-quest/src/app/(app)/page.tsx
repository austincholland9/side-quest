import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight, Heart, Plus } from "lucide-react";
import { TypeIcon } from "@/components/quest/TypeIcon";
import { buttonClasses } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { requireUser } from "@/lib/auth/session";
import { KIND_LABELS, type QuestKind, type QuestType } from "@/lib/quests/catalog";

type BoardQuest = { id: string; host_id: string; kind: QuestKind; type: QuestType; title: string; place_label: string | null; status: string };

function Section({ title, items, userId }: { title: string; items: BoardQuest[]; userId: string }) {
  if (!items.length) return null;
  return (
      <section className="space-y-2">
        <h2 className="eyebrow text-ink-muted">{title}</h2>
        <ul className="space-y-2">
          {items.map((q) => (
            <li key={q.id}>
              <Link href={`/q/${q.id}`} className="flex min-h-16 items-center gap-3 border-t-4 border-pink bg-card/95 px-4 py-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-panel-deep text-pink">
                  <TypeIcon type={q.type} size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-xl leading-tight">{q.title}</span>
                  <span className="block truncate text-sm text-ink-muted">
                    {KIND_LABELS[q.kind].label}
                    {q.host_id === userId ? " · You're hosting" : ""}
                    {q.place_label ? ` · ${q.place_label}` : ""}
                  </span>
                </span>
                <ChevronRight aria-hidden size={20} className="text-ink-muted" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
  );
}

/** A simple list so quest links can be found again. The full board is SQ-8. */
async function QuestList() {
  const { supabase, userId } = await requireUser("/");
  const [{ data: quests }, { data: mine }] = await Promise.all([
    supabase
      .from("quests")
      .select("id, host_id, kind, type, title, place_label, status")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(30)
      .returns<BoardQuest[]>(),
    supabase.from("quest_members").select("quest_id, status").eq("user_id", userId).returns<{ quest_id: string; status: string }[]>(),
  ]);

  const invited = new Set((mine ?? []).filter((m) => m.status === "invited").map((m) => m.quest_id));
  const list = quests ?? [];
  const invites = list.filter((q) => invited.has(q.id));
  const active = list.filter((q) => !invited.has(q.id));

  if (list.length === 0) {
    return (
      <Panel accent className="space-y-5 p-5">
        <ScreenHeader eyebrow="Quest board" title="No quests yet">
          Write the mission, drop a pin, and share it.
        </ScreenHeader>
        <p className="flex items-center gap-2 text-ink">
          <span className="font-display text-pink">+</span>
          <Heart aria-hidden size={18} className="fill-pink text-pink" />
          Every quest you finish together raises your level.
        </p>
      </Panel>
    );
  }


  return (
    <div className="space-y-6">
      <Section title="Invites" items={invites} userId={userId} />
      <Section title="Active" items={active} userId={userId} />
    </div>
  );
}

export default function QuestBoardPage() {
  return (
    <div className="city-backdrop flex flex-1 flex-col justify-end gap-4 px-4 pb-6 pt-[calc(env(safe-area-inset-top)+24px)]">
      <Suspense fallback={<div className="h-48 bg-card/95" aria-busy />}>
        <QuestList />
      </Suspense>
      <Link href="/quests/new" className={buttonClasses("primary", "w-full")}>
        <Plus aria-hidden size={20} strokeWidth={2.5} />
        New quest
      </Link>
    </div>
  );
}
