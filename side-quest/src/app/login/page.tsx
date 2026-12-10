import { Suspense } from "react";
import type { Metadata } from "next";
import { APP_NAME } from "@/config/app";
import { LoginForm } from "@/components/auth/LoginForm";
import { ScreenHeader } from "@/components/ui/ScreenHeader";

export const metadata: Metadata = { title: `Sign in · ${APP_NAME}` };

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col bg-panel px-6 pb-10 pt-[calc(env(safe-area-inset-top)+40px)]">
      <div className="space-y-8">
        <ScreenHeader eyebrow={APP_NAME} title="Sign in">
          No password. We&apos;ll email you a link and a code.
        </ScreenHeader>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
