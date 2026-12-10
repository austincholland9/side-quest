import { z } from "zod";

export const NAME_MAX = 40;

export const nameSchema = z
  .string()
  .trim()
  .min(1, { error: "Add your name so friends know it's you." })
  .max(NAME_MAX, { error: `Keep it under ${NAME_MAX} characters.` });

/**
 * A photo URL must point at this user's own folder in the avatars bucket.
 * Stops a profile from pointing at an arbitrary outside image.
 */
export function isOwnAvatarUrl(url: string, supabaseUrl: string, userId: string): boolean {
  const prefix = `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/avatars/${userId}/`;
  if (!url.startsWith(prefix)) return false;
  const file = url.slice(prefix.length);
  return /^[A-Za-z0-9-]+\.(webp|jpg|jpeg|png)$/.test(file);
}

/** First letter for the avatar tile when there is no photo. */
export function initialOf(name: string): string {
  const first = name.trim().charAt(0);
  return first ? first.toLocaleUpperCase() : "?";
}
