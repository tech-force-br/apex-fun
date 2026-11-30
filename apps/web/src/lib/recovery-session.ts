/**
 * A password-reset link signs the browser in so the new password can be saved.
 * That access token keeps the recovery method until the app signs in again
 * with the new password.
 */

type RecoveryClaims = {
  amr?: unknown;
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

/** True when this access token must stay on the reset screen. */
export function isRecoveryAccessToken(accessToken: string) {
  const amr = accessTokenClaims(accessToken)?.amr;
  if (!Array.isArray(amr)) return false;
  return amr.some((entry) => {
    if (entry === "recovery") return true;
    if (!entry || typeof entry !== "object" || !("method" in entry)) return false;
    return entry.method === "recovery";
  });
}
