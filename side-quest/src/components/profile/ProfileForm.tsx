"use client";

import { useActionState, useRef, useState } from "react";
import { saveProfile, type ProfileState } from "@/app/onboarding/actions";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { resizeToSquareWebp } from "@/lib/profile/resize-image";
import { createClient } from "@/lib/supabase/client";

type ProfileFormProps = {
  userId: string;
  name: string;
  photoUrl: string | null;
  next: string;
  submitLabel: string;
};

export function ProfileForm({ userId, name, photoUrl, next, submitLabel }: ProfileFormProps) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(saveProfile, {});
  const [photo, setPhoto] = useState(photoUrl);
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState(name);
  const fileInput = useRef<HTMLInputElement>(null);

  async function onPickPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setPhotoError(null);
    setUploading(true);
    try {
      const blob = await resizeToSquareWebp(file);
      const ext = blob.type === "image/webp" ? "webp" : "jpg";
      const path = `${userId}/${crypto.randomUUID()}.${ext}`;
      const supabase = createClient();
      const { error } = await supabase.storage.from("avatars").upload(path, blob, {
        contentType: blob.type,
        cacheControl: "31536000",
      });
      if (error) throw error;
      setPhoto(supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl);
    } catch {
      setPhotoError("That photo didn't upload. Try another one.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="photo_url" value={photo ?? ""} />
      <Field
        label="Your name"
        name="name"
        placeholder="Your name"
        autoComplete="given-name"
        maxLength={40}
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
        required
        error={state.error}
      />
      <div className="space-y-2">
        <p className="eyebrow text-ink">
          Your photo
          <span className="ml-2 font-sans text-sm font-semibold normal-case tracking-normal text-ink-muted">optional</span>
        </p>
        <div className="flex items-center gap-3">
          <Avatar name={displayName} photoUrl={photo} size={48} />
          <Button variant="outline" onClick={() => fileInput.current?.click()} disabled={uploading}>
            {uploading ? "Uploading" : photo ? "Change photo" : "Choose photo"}
          </Button>
          {photo ? (
            <Button variant="ghost" onClick={() => setPhoto(null)} disabled={uploading}>
              Remove
            </Button>
          ) : null}
          <input ref={fileInput} type="file" accept="image/*" className="sr-only" onChange={onPickPhoto} tabIndex={-1} aria-hidden />
        </div>
        {photoError ? <p className="text-sm text-pink-soft">{photoError}</p> : null}
      </div>
      <Button type="submit" className="w-full" disabled={pending || uploading}>
        {pending ? "Saving" : submitLabel}
      </Button>
    </form>
  );
}
