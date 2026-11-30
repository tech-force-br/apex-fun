import { createBrowserClient } from "@supabase/ssr";
import { rememberRecovery } from "@/lib/recovery-session";

let recoveryListenerReady = false;

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }
  const client = createBrowserClient(url, key);
  if (!recoveryListenerReady && typeof window !== "undefined") {
    recoveryListenerReady = true;
    client.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" && session?.access_token) {
        rememberRecovery(session.access_token);
      }
    });
  }
  return client;
}
