import type { Locale } from "@/lib/locale";

export type MockSession = {
  email: string;
  language: Locale;
  provider: "password";
  /** Site owner. Missing on older saved sessions, which still count as the owner. */
  isAdmin?: boolean;
};

export type AuthState = {
  session: MockSession | null;
  /** Reset-link token. The study map stays closed until a normal sign-in replaces it. */
  recoveryHold: boolean;
};

/** Student locks apply only when this is explicitly false. */
export function sessionIsAdmin(session: MockSession | null) {
  return session !== null && session.isAdmin !== false;
}

const SESSION_STORAGE_KEY = "apexfun.mock-session";
export const MOCK_SESSION_COOKIE = "apexfun.mock-session";

function parseSessionJson(value: string): MockSession | null {
  try {
    const parsed: unknown = JSON.parse(value);
    return isMockSession(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function parseMockSessionCookie(value: string | undefined): MockSession | null {
  if (!value) return null;
  const direct = parseSessionJson(value);
  if (direct) return direct;
  try {
    return parseSessionJson(decodeURIComponent(value));
  } catch {
    return null;
  }
}

/** Lets a Server Action see the mock session. The browser sends this cookie. */
export function syncSessionCookie(session: MockSession | null) {
  if (typeof document === "undefined") return;
  if (!session) {
    document.cookie = `${MOCK_SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
    return;
  }
  const value = encodeURIComponent(JSON.stringify(session));
  document.cookie = `${MOCK_SESSION_COOKIE}=${value}; Path=/; Max-Age=2592000; SameSite=Lax`;
}

function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "pt-BR";
}

function isMockSession(value: unknown): value is MockSession {
  if (!value || typeof value !== "object") return false;
  const session = value as MockSession;
  return (
    typeof session.email === "string" &&
    session.email.length > 0 &&
    isLocale(session.language) &&
    session.provider === "password" &&
    (session.isAdmin === undefined || typeof session.isAdmin === "boolean")
  );
}

export function writeStoredSession(session: MockSession | null) {
  if (typeof window === "undefined") return;
  syncSessionCookie(session);
  window.localStorage.removeItem(SESSION_STORAGE_KEY);
}

const EMPTY_AUTH: AuthState = { session: null, recoveryHold: false };
let authState: AuthState = EMPTY_AUTH;
const sessionListeners = new Set<() => void>();

function notifySessionListeners() {
  for (const listener of sessionListeners) listener();
}

export function subscribeMockSession(onStoreChange: () => void) {
  sessionListeners.add(onStoreChange);
  return () => {
    sessionListeners.delete(onStoreChange);
  };
}

export function getAuthStateSnapshot(): AuthState {
  return authState;
}

export function getAuthStateServerSnapshot(): AuthState {
  return EMPTY_AUTH;
}

export function getMockSessionSnapshot(): MockSession | null {
  return authState.session;
}

export function getMockSessionServerSnapshot(): MockSession | null {
  return null;
}

export function setAuthState(next: AuthState) {
  if (authState.session === next.session && authState.recoveryHold === next.recoveryHold) return;
  authState = next;
  writeStoredSession(next.session);
  notifySessionListeners();
}

export function setMockSession(session: MockSession | null) {
  setAuthState({ session, recoveryHold: false });
}
