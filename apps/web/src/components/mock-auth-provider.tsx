"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  readSessionFromSupabase,
  SESSION_INVALID,
  SESSION_UNAVAILABLE,
} from "@/lib/auth-session";
import type { Locale } from "@/lib/locale";
import { sessionMustStayOnReset } from "@/lib/recovery-session";
import {
  getAuthStateServerSnapshot,
  getAuthStateSnapshot,
  setAuthState,
  setMockSession,
  subscribeMockSession,
  syncSessionCookie,
  type MockSession,
} from "@/lib/mock-auth";
import { setStudentView } from "@/lib/student-view";
import { createClient } from "@/lib/supabase/client";

type MockAuthContextValue = {
  ready: boolean;
  session: MockSession | null;
  /** Reset-link session. The study map stays closed until the new password is saved. */
  recoveryHold: boolean;
  signIn: (session: MockSession) => void;
  signOut: () => Promise<void>;
  setLanguage: (language: Locale) => void;
};

const MockAuthContext = createContext<MockAuthContextValue | null>(null);

function subscribeHydrated() {
  return () => {};
}

export function MockAuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { session, recoveryHold } = useSyncExternalStore(
    subscribeMockSession,
    getAuthStateSnapshot,
    getAuthStateServerSnapshot,
  );
  const hydrated = useSyncExternalStore(
    subscribeHydrated,
    () => true,
    () => false,
  );
  const [ready, setReady] = useState(false);
  // Shared by the effect and signOut so a sign-out invalidates an in-flight
  // session read and never lets a stale resolution settle the auth state.
  const generationRef = useRef(0);

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    window.localStorage.removeItem("apexfun.mock-session");

    let supabase: ReturnType<typeof createClient>;
    try {
      supabase = createClient();
    } catch {
      queueMicrotask(() => {
        if (!cancelled) setReady(true);
      });
      return;
    }

    // Only the latest resolution may settle. It writes the auth state and then
    // lifts the loading state in the same guarded step, so ready never turns on
    // while a newer lookup is still in flight (which would read as signed out
    // and bounce the tab to the logged-out page).
    function settle(current: number, next: { session: MockSession | null; recoveryHold: boolean }) {
      if (cancelled || current !== generationRef.current) return;
      setAuthState(next);
      setReady(true);
    }

    async function resolveSession(nextSession: { access_token: string } | null) {
      const current = ++generationRef.current;
      const accessToken = nextSession?.access_token;
      if (accessToken && sessionMustStayOnReset(accessToken)) {
        settle(current, { session: null, recoveryHold: true });
        return;
      }
      if (!nextSession) {
        settle(current, { session: null, recoveryHold: false });
        return;
      }
      // A present auth user whose profile read failed on a transport miss is not
      // a signed-out browser. Leave the loading state up and read again so a
      // refresh is never bounced to the logged-out page on a transient miss. A
      // profile that is present but shaped wrong never heals, so stop early.
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const next = await readSessionFromSupabase(supabase);
        if (cancelled || current !== generationRef.current) return;
        if (next === SESSION_INVALID) {
          settle(current, { session: null, recoveryHold: false });
          return;
        }
        if (next !== SESSION_UNAVAILABLE) {
          settle(current, { session: next, recoveryHold: false });
          return;
        }
        await new Promise((resolve) => window.setTimeout(resolve, 250));
        if (cancelled || current !== generationRef.current) return;
      }
      settle(current, { session: null, recoveryHold: false });
    }

    // The first lookup. A rejection is terminal, so this settle owns the
    // outcome. A later auth event that already settled wins over it.
    void supabase.auth
      .getSession()
      .then(({ data }) => resolveSession(data.session))
      .catch(() => {
        const rejected = generationRef.current;
        settle(rejected, { session: null, recoveryHold: false });
      });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      window.setTimeout(() => {
        if (!cancelled) void resolveSession(nextSession);
      }, 0);
    });

    return () => {
      cancelled = true;
      subscription.subscription.unsubscribe();
    };
  }, [hydrated]);

  useEffect(() => {
    if (!ready || !recoveryHold) return;
    if (pathname === "/auth/callback") return;
    router.replace("/auth/callback");
  }, [ready, recoveryHold, pathname, router]);

  useEffect(() => {
    if (!ready) return;
    syncSessionCookie(session);
  }, [ready, session]);

  const value = useMemo<MockAuthContextValue>(
    () => ({
      ready,
      session,
      recoveryHold,
      signIn(next) {
        setMockSession(next);
      },
      async signOut() {
        // Invalidate any in-flight session read so a slow retry cannot settle a
        // stale profile over this deliberate sign-out.
        generationRef.current += 1;
        setStudentView(false);
        try {
          await createClient().auth.signOut();
        } catch {
          // The local session still goes away.
        }
        setMockSession(null);
      },
      setLanguage(language) {
        if (!session || session.language === language) return;
        const previous = session;
        setMockSession({ ...session, language });
        void (async () => {
          try {
            const supabase = createClient();
            const { data } = await supabase.auth.getUser();
            if (!data.user) return;
            const { error } = await supabase
              .from("profiles")
              .update({ language })
              .eq("id", data.user.id);
            if (error) setMockSession(previous);
          } catch {
            setMockSession(previous);
          }
        })();
      },
    }),
    [ready, recoveryHold, session],
  );

  return (
    <MockAuthContext.Provider value={value}>{children}</MockAuthContext.Provider>
  );
}

export function useMockAuth() {
  const context = useContext(MockAuthContext);
  if (!context) {
    throw new Error("useMockAuth must be used within MockAuthProvider");
  }
  return context;
}
