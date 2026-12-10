"use client";

import { useState, useTransition } from "react";
import { UserPlus } from "lucide-react";
import { createInvite } from "@/app/invites/actions";
import { Button } from "@/components/ui/Button";
import { APP_NAME } from "@/config/app";
import { shareLink } from "@/lib/share";

export function InviteButton({ inviterName }: { inviterName: string }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);

  function onClick() {
    setMessage(null);
    setFallbackUrl(null);
    startTransition(async () => {
      const result = await createInvite();
      if ("error" in result) {
        setMessage(result.error);
        return;
      }
      const outcome = await shareLink({
        title: APP_NAME,
        text: `${inviterName} invited you to ${APP_NAME}.`,
        url: result.url,
      });
      if (outcome === "copied") setMessage("Link copied. Paste it in a text.");
      if (outcome === "failed") {
        setMessage("Copy this link and send it:");
        setFallbackUrl(result.url);
      }
    });
  }

  return (
    <div className="space-y-2">
      <Button onClick={onClick} disabled={pending} className="w-full">
        <UserPlus aria-hidden size={20} strokeWidth={2.5} />
        {pending ? "Making a link" : "Invite someone"}
      </Button>
      <p role="status" className="min-h-6 text-sm text-ink-muted">
        {message}
      </p>
      {fallbackUrl ? (
        <input readOnly value={fallbackUrl} onFocus={(e) => e.currentTarget.select()} className="h-12 w-full border border-field-line bg-field px-3 text-ink" />
      ) : null}
    </div>
  );
}
