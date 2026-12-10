import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "That email doesn't look right." }));

/** Supabase email codes are 6 to 10 digits depending on project settings. */
export const otpSchema = z
  .string()
  .trim()
  .regex(/^\d{6,10}$/, { error: "Enter the code from the email." });
