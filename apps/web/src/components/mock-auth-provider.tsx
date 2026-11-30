"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { sessionFromSupabase } from "@/lib/auth-session";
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

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    let generation = 0;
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

    async function applySession(session: { access_token: string } | null) {
      const current = ++generation;
      const accessToken = session?.access_token;
      if (accessToken && sessionMustStayOnReset(accessToken)) {
        if (!cancelled && current === generation) {
          setAuthState({ session: null, recoveryHold: true });
        }
        return;
      }
      const next = session ? await sessionFromSupabase(supabase) : null;
      if (cancelled || current !== generation) return;
      setAuthState({ session: next, recoveryHold: false });
    }

    void supabase.auth
      .getSession()
      .then(({ data }) => applySession(data.session))
      .catch(() => {
        if (!cancelled) setAuthState({ session: null, recoveryHold: false });
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      window.setTimeout(() => {
        if (!cancelled) void applySession(nextSession);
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
