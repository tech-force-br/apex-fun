/**
 * A password-reset link signs the browser in so the new password can be saved.
 * Supabase emits PASSWORD_RECOVERY for that sign-in. Some of those access
 * tokens use amr method `recovery`. verifyOtp uses method `otp` instead.
 * The browser stores one session id until the new password is saved.
 * `done:<sessionId>` means that reset already finished, so a leftover
 * recovery amr does not send the browser back to the reset screen.
 */

const STORAGE_KEY = "apexfun.recovery-session";

// Cleared in this page load. A later applySession must not reopen the reset
// screen. The next remembered recovery session clears it.
let recoveryReleased = false;

type RecoveryClaims = {
  amr?: unknown;
  session_id?: unknown;
};

function decodeBase64Url(value: string) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function accessTokenClaims(accessToken: string): RecoveryClaims | null {
  const payload = accessToken.split(".")[1];
  if (!payload) return null;
  try {
    const parsed: unknown = JSON.parse(decodeBase64Url(payload));
    if (!parsed || typeof parsed !== "object") return null;
    return parsed as RecoveryClaims;
  } catch {
    return null;
  }
}

function sessionIdFromAccessToken(accessToken: string) {
  const sessionId = accessTokenClaims(accessToken)?.session_id;
  return typeof sessionId === "string" && sessionId ? sessionId : null;
}

function browserStorage(): Storage | null {
  try {
    if (typeof localStorage === "undefined") return null;
    return localStorage;
  } catch {
    return null;
  }
}

function readRaw() {
  const storage = browserStorage();
  if (!storage) return null;
  try {
    return storage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeRaw(value: string | null) {
  const storage = browserStorage();
  if (!storage) return false;
  try {
    if (value) storage.setItem(STORAGE_KEY, value);
    else storage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

function doneMark(sessionId: string) {
  return `done:${sessionId}`;
}

/** Remember this reset-link session until the new password is saved. */
export function rememberRecovery(accessToken: string) {
  const sessionId = sessionIdFromAccessToken(accessToken);
  if (!sessionId) return false;
  if (readRaw() === doneMark(sessionId)) return false;
  recoveryReleased = false;
  return writeRaw(sessionId);
}

/** The new password is saved. This browser leaves the reset screen. */
export function clearRecovery() {
  const raw = readRaw();
  recoveryReleased = true;
  if (raw && !raw.startsWith("done:")) writeRaw(doneMark(raw));
}

function amrIsRecovery(amr: unknown) {
  if (!Array.isArray(amr)) return false;
  return amr.some((entry) => {
    if (entry === "recovery") return true;
    if (!entry || typeof entry !== "object" || !("method" in entry)) return false;
    return entry.method === "recovery";
  });
}

/** True when this access token must stay on the reset screen. */
export function sessionMustStayOnReset(accessToken: string) {
  if (recoveryReleased) return false;
  const sessionId = sessionIdFromAccessToken(accessToken);
  const raw = readRaw();
  if (sessionId && raw === doneMark(sessionId)) return false;
  if (sessionId && raw === sessionId) return true;
  return amrIsRecovery(accessTokenClaims(accessToken)?.amr);
}
