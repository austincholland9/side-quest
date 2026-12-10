import { Suspense } from "react";
import { InviteButton } from "@/components/people/InviteButton";
import { Avatar } from "@/components/ui/Avatar";
import { Panel } from "@/components/ui/Panel";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { getMyProfile, requireUser, type Profile } from "@/lib/auth/session";

type ConnectionRow = { user_a: string; user_b: string };

async function PeopleList({ searchParams }: { searchParams: PageProps<"/people">["searchParams"] }) {
  const { supabase, userId } = await requireUser("/people");
  const [me, params, connections] = await Promise.all([
    getMyProfile(),
    searchParams,
    supabase.from("connections").select("user_a, user_b").eq("status", "active").returns<ConnectionRow[]>(),
  ]);

  const otherIds = (connections.data ?? []).map((c) => (c.user_a === userId ? c.user_b : c.user_a));
  const { data: people } = otherIds.length
    ? await supabase.from("profiles").select("id, name, photo_url").in("id", otherIds).order("name").returns<Profile[]>()
    : { data: [] as Profile[] };

  return (
    <div className="space-y-6">
      {params.joined ? (
        <Panel accent className="px-4 py-3">
          <p className="font-display text-xl">You&apos;re connected</p>
          <p className="text-ink-muted">Send each other quests from here.</p>
        </Panel>
      ) : null}

      {people && people.length > 0 ? (
        <ul className="divide-y divide-field-line border-y border-field-line">
          {people.map((p) => (
            <li key={p.id} className="flex min-h-16 items-center gap-3 py-3">
              <Avatar name={p.name} photoUrl={p.photo_url} size={44} />
              <span className="font-display text-xl">{p.name || "New player"}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-ink-muted">No one here yet. Invite someone to your first quest.</p>
      )}

      <InviteButton inviterName={me?.name ?? "A friend"} />
    </div>
  );
}

export default function PeoplePage(props: PageProps<"/people">) {
  return (
    <div className="flex-1 space-y-6 bg-panel px-4 pt-[calc(env(safe-area-inset-top)+24px)]">
      <ScreenHeader eyebrow="Your crew" title="People" />
      <Suspense>
        <PeopleList searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
