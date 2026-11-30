import assert from "node:assert/strict";
import { test } from "node:test";
import { isRecoveryAccessToken } from "./recovery-session.ts";

function token(payload: object) {
  const part = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${part({ alg: "none", typ: "JWT" })}.${part(payload)}.sig`;
}

test("a recovery access token stays on the reset screen", () => {
  const recoveryToken = token({
    amr: [{ method: "recovery", timestamp: 1 }],
  });
  assert.equal(isRecoveryAccessToken(recoveryToken), true);
  assert.equal(isRecoveryAccessToken(token({ amr: ["recovery"] })), true);
});

test("a password access token opens the app", () => {
  const passwordToken = token({
    amr: [{ method: "password", timestamp: 1 }],
  });
  assert.equal(isRecoveryAccessToken(passwordToken), false);
  assert.equal(isRecoveryAccessToken("not-a-jwt"), false);
});
