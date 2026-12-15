"use server";

import { createClient } from "@supabase/supabase-js";
import { appEnvironment } from "@/lib/app-environment";
import {
  accountFieldError,
  mapSupabaseAuthError,
  normalizeEmail,
  type AuthFieldError,
} from "@/lib/auth-password";
import type { Locale } from "@/lib/locale";
import { logError } from "@/lib/logger";

export type RegisterResult =
  | { ok: true; emailSent: true }
  | { ok: true; emailSent: false; notice: AuthFieldError }
  | { ok: false; error: AuthFieldError };

function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

export async function registerAccount(input: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  language: Locale;
}): Promise<RegisterResult> {
  const fieldError = accountFieldError({
    name: input.name,
    email: input.email,
    password: input.password,
    confirmPassword: input.confirmPassword,
    language: input.language,
    requireName: true,
  });
  if (fieldError) return { ok: false, error: fieldError };

  const supabase = adminClient();
  if (!supabase) {
    await logError({
      source: "registerAccount",
      message: "service client unavailable",
    });
    return { ok: false, error: "unavailable" };
  }

  const email = normalizeEmail(input.email);
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password: input.password,
    email_confirm: false,
    user_metadata: {
      name: input.name.trim(),
      language: input.language,
    },
    app_metadata: {
      environment: appEnvironment(),
    },
  });

  if (error) {
    const mapped = mapSupabaseAuthError(error, "unavailable");
    // A field error the learner can fix is not a backend error. Everything
    // that falls back to unavailable is.
    if (mapped === "unavailable") {
      await logError({
        source: "registerAccount",
        message: error.message || "create user failed",
        error,
        context: { code: error.code ?? null, status: error.status ?? null },
      });
    }
    return { ok: false, error: mapped };
  }
  if (!data.user) {
    await logError({
      source: "registerAccount",
      message: "create user returned no user",
    });
    return { ok: false, error: "unavailable" };
  }

  const { error: resendError } = await supabase.auth.resend({
    type: "signup",
    email,
  });
  // The account and profile are already committed. A failed send must still
  // open the code step, which can request another code.
  if (resendError) {
    await logError({
      source: "registerAccount",
      message: resendError.message || "signup email resend failed",
      error: resendError,
      context: { code: resendError.code ?? null, status: resendError.status ?? null },
      user: { id: data.user.id, label: input.name.trim() },
    });
    return {
      ok: true,
      emailSent: false,
      notice: mapSupabaseAuthError(resendError, "recovery_failed"),
    };
  }
  return { ok: true, emailSent: true };
}
