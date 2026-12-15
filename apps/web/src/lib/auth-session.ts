import type { SupabaseClient } from "@supabase/supabase-js";
import type { MockSession } from "@/lib/mock-auth";
import type { Locale } from "@/lib/locale";

function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "pt-BR";
}

/**
 * A profile read that failed for a transport-shaped reason (network, RLS, a row
 * the account has not written yet). It is not the same as a signed-out browser,
 * and it may heal on its own, so the auth gate reads again before giving up.
 * The auth gate keeps the loading state on this so a signed-in refresh is never
 * bounced to the logged-out page on a transient miss.
 */
export const SESSION_UNAVAILABLE = "unavailable" as const;
export type SessionUnavailable = typeof SESSION_UNAVAILABLE;

/**
 * A profile row that is present but cannot satisfy the site (a language that is
 * not `en`/`pt-BR`, an empty email). The profile trigger writes these at signup,
 * so this will not heal by reading again. The auth gate does not retry it.
 */
export const SESSION_INVALID = "invalid" as const;
export type SessionInvalid = typeof SESSION_INVALID;

export type ReadSession = MockSession | null | SessionUnavailable | SessionInvalid;

async function readProfileSession(
  supabase: SupabaseClient,
  userId: string,
): Promise<ReadSession> {
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("email, language, is_admin")
    .eq("id", userId)
    .maybeSingle();

  if (error) return SESSION_UNAVAILABLE;
  // The profile trigger creates the row at signup, so an absent row is a
  // not-written-yet miss that may heal; a present row with a bad shape is not.
  if (!profile) return SESSION_UNAVAILABLE;
  if (typeof profile.email !== "string" || !profile.email) return SESSION_INVALID;
  if (!isLocale(profile.language)) return SESSION_INVALID;

  return {
    email: profile.email,
    language: profile.language,
    provider: "password",
    isAdmin: profile.is_admin === true,
  };
}

/**
 * Reads the signed-in profile. Admin is profiles.is_admin, never a default.
 * Returns null only when there is no auth user at all. A present user whose
 * profile could not be read answers SESSION_UNAVAILABLE or SESSION_INVALID.
 */
export async function readSessionFromSupabase(
  supabase: SupabaseClient,
): Promise<ReadSession> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) return SESSION_UNAVAILABLE;
  const user = userData.user;
  if (!user) return null;
  return readProfileSession(supabase, user.id);
}

/**
 * Reads the signed-in profile. Admin is profiles.is_admin, never a default.
 * Collapses both unavailable cases to null for callers that treat an unreadable
 * profile the same as a signed-out browser (admin page, password reset).
 */
export async function sessionFromSupabase(
  supabase: SupabaseClient,
): Promise<MockSession | null> {
  const session = await readSessionFromSupabase(supabase);
  return session === SESSION_UNAVAILABLE || session === SESSION_INVALID ? null : session;
}
