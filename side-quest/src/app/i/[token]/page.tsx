import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { APP_NAME } from "@/config/app";
import { JoinForm } from "@/components/people/JoinForm";
import { Avatar } from "@/components/ui/Avatar";
import { buttonClasses } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { Tag } from "@/components/ui/Tag";
import { getUserId } from "@/lib/auth/session";
import { inviteHeadline } from "@/lib/invites/copy";
import { createClient } from "@/lib/supabase/server";

// Link previews in Messages show only this, never who sent it.
export const metadata: Metadata = {
  title: `You're invited · ${APP_NAME}`,
  description: "Someone wants to quest with you.",
  robots: { index: false, follow: false },
};

type Preview = {
  inviter_id: string;
  inviter_name: string;
  inviter_photo_url: string | null;
  usable: boolean;
  quest_id: string | null;
  quest_title: string | null;
  quest_kind: "favor" | "together" | "solo" | null;
  invitee_count: number;
};


async function Invite({ params }: { params: PageProps<"/i/[token]">["params"] }) {
  const { token } = await params;
  const supabase = await createClient();
  const [{ data }, userId] = await Promise.all([
    supabase.rpc("get_invite_preview", { p_token: token }),
    getUserId(),
  ]);
  const invite = (data as Preview[] | null)?.[0];

  if (!invite || !invite.usable) {
    return (
      <Panel accent className="space-y-4 p-5">
        <p className="eyebrow text-ink-muted">Invite</p>
        <h1 className="font-display text-4xl leading-none">Link expired</h1>
        <p className="text-ink-muted">This invite doesn&apos;t work anymore. Ask your friend for a new one.</p>
        <Link href="/" className={buttonClasses("outline", "w-full")}>
          Open {APP_NAME}
        </Link>
      </Panel>
    );
  }

  const name = invite.inviter_name || "A friend";
  const isSelf = userId === invite.inviter_id;
  const isQuest = Boolean(invite.quest_id);
  // Invitee count includes people already on the quest; the viewer is one more.
  const headline = isQuest ? inviteHeadline(name, invite.invitee_count) : `${name} invited you`;

  return (
    <Panel accent className="space-y-5 p-5">
      <Tag className="absolute right-0 top-0">Invite</Tag>
      <div className="flex items-center gap-4 pt-4">
        <Avatar name={name} photoUrl={invite.inviter_photo_url} size={56} />
        <h1 className="font-display text-3xl leading-none">{headline}</h1>
      </div>
      {isQuest ? (
        <p className="font-display text-2xl text-pink">{invite.quest_title}</p>
      ) : (
        <p className="text-ink">Join {APP_NAME} to send each other quests, do favors and level up together.</p>
      )}
      <hr className="border-field-line" />
      {isSelf ? (
        <p className="text-ink-muted">This is your own invite link. Send it to a friend.</p>
      ) : userId ? (
        <JoinForm token={token} label={isQuest ? "I'm in" : `Join ${name}`} />
      ) : (
        <Link href={`/login?next=${encodeURIComponent(`/i/${token}`)}`} className={buttonClasses("primary", "w-full")}>
          Sign in to join
        </Link>
      )}
    </Panel>
  );
}

export default function InvitePage(props: PageProps<"/i/[token]">) {
  return (
    <main className="city-backdrop flex min-h-dvh flex-1 flex-col justify-end px-4 pb-[calc(env(safe-area-inset-bottom)+24px)]">
      <div className="mx-auto w-full max-w-md">
        <Suspense fallback={<Panel accent className="h-64" aria-busy />}>
          <Invite params={props.params} />
        </Suspense>
      </div>
    </main>
  );
}
