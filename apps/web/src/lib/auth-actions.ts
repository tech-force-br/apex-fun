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

export type RegisterResult =
  | { ok: true }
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
  if (!supabase) return { ok: false, error: "unavailable" };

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

  if (error) return { ok: false, error: mapSupabaseAuthError(error, "unavailable") };
  if (!data.user) return { ok: false, error: "unavailable" };

  const { error: resendError } = await supabase.auth.resend({
    type: "signup",
    email,
  });
  if (resendError) return { ok: false, error: mapSupabaseAuthError(resendError, "unavailable") };
  return { ok: true };
}
