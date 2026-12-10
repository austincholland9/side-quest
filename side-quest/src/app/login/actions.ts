"use server";

import { redirect } from "next/navigation";
import { safeNextPath } from "@/lib/auth/next-path";
import { emailSchema, otpSchema } from "@/lib/auth/schema";
import { getRequestOrigin } from "@/lib/request-origin";
import { createClient } from "@/lib/supabase/server";

export type LoginState =
  | { step: "email"; error?: string; email?: string }
  | { step: "code"; email: string; error?: string; resent?: boolean };

/** One action for the whole sign-in flow, picked by the "intent" field. */
export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const intent = formData.get("intent");
  if (intent === "verify") return verifyCode(formData);
  if (intent === "restart") return { step: "email" };
  return sendCode(formData);
}

async function sendCode(formData: FormData): Promise<LoginState> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) {
    return { step: "email", error: parsed.error.issues[0]?.message, email: String(formData.get("email") ?? "") };
  }
  const email = parsed.data;
  const next = safeNextPath(formData.get("next"));
  const origin = await getRequestOrigin();

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: `${origin}/auth/confirm?next=${encodeURIComponent(next)}`,
    },
  });

  if (error) {
    const tooMany = error.status === 429;
    return {
      step: "email",
      email,
      error: tooMany
        ? "Too many tries. Wait a minute and try again."
        : "We couldn't send the email. Check the address and try again.",
    };
  }

  return { step: "code", email, resent: formData.get("intent") === "resend" };
}

async function verifyCode(formData: FormData): Promise<LoginState> {
  const email = emailSchema.safeParse(formData.get("email"));
  if (!email.success) return { step: "email", error: "Start again with your email." };

  const code = otpSchema.safeParse(formData.get("code"));
  if (!code.success) {
    return { step: "code", email: email.data, error: code.error.issues[0]?.message };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({
    email: email.data,
    token: code.data,
    type: "email",
  });

  if (error) {
    return { step: "code", email: email.data, error: "That code didn't work. Check it or send a new one." };
  }

  redirect(safeNextPath(formData.get("next")));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
