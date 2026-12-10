"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { login, type LoginState } from "@/app/login/actions";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";

const initial: LoginState = { step: "email" };

export function LoginForm() {
  const params = useSearchParams();
  const next = params.get("next") ?? "/";
  const linkFailed = params.get("error") === "link";
  const [state, action, pending] = useActionState(login, initial);

  if (state.step === "code") {
    return (
      <form action={action} className="space-y-6">
        <input type="hidden" name="email" value={state.email} />
        <input type="hidden" name="next" value={next} />
        <p className="text-ink">
          We sent a sign-in link and a code to <strong className="font-semibold">{state.email}</strong>. Tap the
          link, or type the code here.
        </p>
        <Field
          label="Code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          maxLength={10}
          placeholder="123456"
          error={state.error}
          autoFocus
        />
        <Button type="submit" name="intent" value="verify" className="w-full" disabled={pending}>
          {pending ? "Checking" : "Sign in"}
        </Button>
        <div className="flex flex-wrap items-center gap-x-6">
          <Button type="submit" name="intent" value="resend" variant="ghost" className="px-0" disabled={pending}>
            {state.resent ? "Sent again" : "Send a new code"}
          </Button>
          <Button type="submit" name="intent" value="restart" variant="ghost" className="px-0" disabled={pending}>
            Use a different email
          </Button>
        </div>
      </form>
    );
  }

  return (
    <form action={action} className="space-y-5">
      {linkFailed ? (
        <p className="border-l-4 border-pink bg-field px-4 py-3 text-ink">
          That link didn&apos;t work or has expired. Send a new one below.
        </p>
      ) : null}
      <input type="hidden" name="next" value={next} />
      <Field
        label="Email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="you@example.com"
        defaultValue={state.email}
        required
        error={state.error}
      />
      <Button type="submit" name="intent" value="send" className="w-full" disabled={pending}>
        {pending ? "Sending" : "Email me a link"}
      </Button>
    </form>
  );
}
