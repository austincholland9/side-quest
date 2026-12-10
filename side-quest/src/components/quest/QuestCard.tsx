import { Heart, MapPin } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Panel } from "@/components/ui/Panel";
import { Tag } from "@/components/ui/Tag";
import { cn } from "@/components/ui/cn";
import type { PersonRow, QuestRow } from "@/lib/quests/load";

type QuestCardProps = {
  quest: Pick<QuestRow, "title" | "details" | "hearts" | "place_label" | "kind">;
  host: PersonRow;
  /** Shown in the corner tag, e.g. "New quest". */
  tag?: string;
  className?: string;
  children?: React.ReactNode;
};

/** The mission card from the reference: navy panel, pink top edge, square avatar. */
export function QuestCard({ quest, host, tag, className, children }: QuestCardProps) {
  const hostName = host.name || "A friend";
  return (
    <Panel accent className={cn("p-5", className)}>
      {tag ? <Tag className="absolute right-0 top-0">{tag}</Tag> : null}
      <div className={cn("flex items-start gap-3", tag && "pt-5")}>
        <Avatar name={hostName} photoUrl={host.photo_url} size={44} />
        <h1 className="font-display text-[1.75rem] leading-[1.05]">{quest.title}</h1>
      </div>
      {quest.hearts ? (
        <p className="mt-4 flex items-center gap-1.5 text-ink">
          <span className="font-display text-pink">+</span>
          {Array.from({ length: quest.hearts }, (_, i) => (
            <Heart key={i} aria-hidden size={18} className="fill-pink text-pink" />
          ))}
          <span className="ml-1">
            {quest.kind === "favor" ? `${hostName} will appreciate this` : "Hearts for everyone who shows up"}
          </span>
        </p>
      ) : null}
      {quest.details ? <p className="mt-3 whitespace-pre-line text-ink">{quest.details}</p> : null}
      {quest.place_label ? (
        <>
          <hr className="mt-4 border-field-line" />
          <p className="mt-3 flex items-center gap-2 text-ink-muted">
            <MapPin aria-hidden size={18} />
            {quest.place_label}
          </p>
        </>
      ) : null}
      {children}
    </Panel>
  );
}
