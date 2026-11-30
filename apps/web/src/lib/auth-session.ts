import type { SupabaseClient } from "@supabase/supabase-js";
import type { MockSession } from "@/lib/mock-auth";
import type { Locale } from "@/lib/locale";

function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "pt-BR";
}

/** Reads the signed-in profile. Admin is profiles.is_admin, never a default. */
export async function sessionFromSupabase(
  supabase: SupabaseClient,
): Promise<MockSession | null> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  const user = userData.user;
  if (userError || !user) return null;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("email, language, is_admin")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !profile || typeof profile.email !== "string" || !profile.email) {
    return null;
  }
  if (!isLocale(profile.language)) return null;

  return {
    email: profile.email,
    language: profile.language,
    provider: "password",
    isAdmin: profile.is_admin === true,
  };
}
