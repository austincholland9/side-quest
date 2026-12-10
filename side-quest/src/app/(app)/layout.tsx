import { Suspense } from "react";
import { BottomBar, BottomBarView } from "@/components/BottomBar";
import { ProfileGate } from "@/components/ProfileGate";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col pb-[calc(var(--spacing-bar)+env(safe-area-inset-bottom))]">
        <Suspense fallback={<div className="flex-1 bg-panel" aria-busy />}>
          <ProfileGate>{children}</ProfileGate>
        </Suspense>
      </main>
      <Suspense fallback={<BottomBarView pathname={null} />}>
        <BottomBar />
      </Suspense>
    </>
  );
}
