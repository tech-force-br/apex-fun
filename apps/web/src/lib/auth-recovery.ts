import { createClient } from "@/lib/supabase/client";
import {
  emailFieldError,
  mapSupabaseAuthError,
  normalizeEmail,
  type AuthFieldError,
} from "@/lib/auth-password";

export function recoveryRedirect(origin: string) {
  return `${origin}/auth/callback`;
}

/** Same message whether or not the email has an account. */
export async function sendRecoveryEmail(
  email: string,
  origin: string,
): Promise<{ ok: true } | { ok: false; error: AuthFieldError }> {
  const emailError = emailFieldError(email);
  if (emailError) return { ok: false, error: emailError };

  const supabase = createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(normalizeEmail(email), {
    redirectTo: recoveryRedirect(origin),
  });
  if (!error) return { ok: true };
  return { ok: false, error: mapSupabaseAuthError(error, "recovery_failed") };
}
