"use client";

import { useActionState } from "react";
import { acceptInvite, type AcceptInviteState } from "@/app/invites/actions";
import { Button } from "@/components/ui/Button";

export function JoinForm({ token, label }: { token: string; label: string }) {
  const [state, action, pending] = useActionState<AcceptInviteState, FormData>(acceptInvite, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="token" value={token} />
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Joining" : label}
      </Button>
      {state.error ? <p className="text-sm text-pink-soft">{state.error}</p> : null}
    </form>
  );
}
