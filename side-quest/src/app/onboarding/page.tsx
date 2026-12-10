import { Suspense } from "react";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { safeNextPath } from "@/lib/auth/next-path";
import { getMyProfile, requireUser } from "@/lib/auth/session";

async function OnboardingForm({ searchParams }: { searchParams: PageProps<"/onboarding">["searchParams"] }) {
  const { userId } = await requireUser("/onboarding");
  const [profile, params] = await Promise.all([getMyProfile(), searchParams]);
  const next = safeNextPath(params.next);
  const isNew = !profile?.name;
  return (
    <div className="space-y-8">
      <ScreenHeader eyebrow={isNew ? "Player setup" : "Profile"} title={isNew ? "Who's playing?" : "Edit profile"}>
        {isNew ? "Friends see your name and photo on quests." : "This is how friends see you."}
      </ScreenHeader>
      <ProfileForm
        userId={userId}
        name={profile?.name ?? ""}
        photoUrl={profile?.photo_url ?? null}
        next={next}
        submitLabel={isNew ? "Let's go" : "Save"}
      />
    </div>
  );
}

export default function OnboardingPage(props: PageProps<"/onboarding">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col bg-panel px-6 pb-10 pt-[calc(env(safe-area-inset-top)+40px)]">
      <Suspense>
        <OnboardingForm searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
