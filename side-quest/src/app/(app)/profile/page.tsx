import { Suspense } from "react";
import Link from "next/link";
import { signOut } from "@/app/login/actions";
import { Avatar } from "@/components/ui/Avatar";
import { Button, buttonClasses } from "@/components/ui/Button";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { getMyProfile } from "@/lib/auth/session";

async function ProfileCard() {
  const profile = await getMyProfile();
  const name = profile?.name ?? "";
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Avatar name={name} photoUrl={profile?.photo_url} size={72} />
        <div>
          <p className="font-display text-3xl leading-none">{name}</p>
          <p className="pt-1 text-ink-muted">Level and XP show up after your first quest.</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link href="/onboarding?next=/profile" className={buttonClasses("outline")}>
          Edit profile
        </Link>
        <form action={signOut}>
          <Button type="submit" variant="ghost">
            Sign out
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <div className="flex-1 space-y-6 bg-panel px-4 pt-[calc(env(safe-area-inset-top)+24px)]">
      <ScreenHeader eyebrow="Player" title="Profile" />
      <Suspense>
        <ProfileCard />
      </Suspense>
    </div>
  );
}
