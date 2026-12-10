import { Avatar } from "@/components/ui/Avatar";
import type { QuestView } from "@/lib/quests/load";

const STATUS_LABEL: Record<QuestView["members"][number]["status"], string> = {
  invited: "Invited",
  accepted: "In",
  done: "Done",
  rewarded: "Rewarded",
  passed: "Can't make it",
};

/** Who is in: host first, then everyone invited, with their status. Compact, to leave room for the map. */
export function MemberList({ view }: { view: QuestView }) {
  const rows = [
    { id: view.host.id, name: view.host.name || "Host", photo: view.host.photo_url, status: "Host" },
    ...view.members.map((m) => ({
      id: m.user_id,
      name: m.person.name || "New player",
      photo: m.person.photo_url,
      status: STATUS_LABEL[m.status],
    })),
  ];
  return (
    <section aria-labelledby="who-is-in" className="space-y-2">
      <h2 id="who-is-in" className="eyebrow text-ink-muted">
        Who&apos;s in
      </h2>
      <ul className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
        {rows.map((r) => (
          <li key={r.id} className="flex shrink-0 items-center gap-2">
            <Avatar name={r.name} photoUrl={r.photo} size={32} />
            <span className="leading-tight">
              <span className="block font-display text-base">{r.name}</span>
              <span className="block text-xs text-ink-muted">{r.status}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
