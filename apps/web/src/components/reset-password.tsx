"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { PageSpinner } from "@/components/check-result";
import { LanguageToggle } from "@/components/language-toggle";
import { useMockAuth } from "@/components/mock-auth-provider";
import { PasswordField } from "@/components/password-field";
import { PageScroll } from "@/components/site-footer";
import { useLocale } from "@/components/locale-provider";
import { authCopy } from "@/lib/auth-copy";
import { mapSupabaseAuthError, passwordFieldError, type AuthFieldError } from "@/lib/auth-password";
import { sessionFromSupabase } from "@/lib/auth-session";
import { sendRecoveryEmail } from "@/lib/auth-recovery";
import { clearRecovery, rememberRecovery, sessionMustStayOnReset } from "@/lib/recovery-session";
import { chromeCopy } from "@/lib/locale";
import { createClient } from "@/lib/supabase/client";

const fieldClassName =
  "mt-1.5 w-full rounded-md border border-line bg-white px-3 py-2.5 text-ink outline-none placeholder:text-muted/80 focus:border-accent focus:ring-2 focus:ring-accent/30";

type Phase = "checking" | "expired" | "reset";

function linkFailed(params: URLSearchParams) {
  return Boolean(params.get("error") || params.get("error_code") || params.get("error_description"));
}

type RecoveryPhase = "reset" | "expired";

function openReset(accessToken: string): RecoveryPhase {
  rememberRecovery(accessToken);
  return sessionMustStayOnReset(accessToken) ? "reset" : "expired";
}

// The PKCE exchange result includes redirectType. The public AuthTokenResponse type omits it.
function isRecoveryRedirect(data: object) {
  return "redirectType" in data && data.redirectType === "recovery";
}

// Dev runs this effect twice before the one-time code is exchanged.
// The promise is dropped when it settles, so a failed link can be tried again.
let recoveryRead: Promise<RecoveryPhase> | null = null;

function clearRecoveryParams() {
  const url = new URL(window.location.href);
  url.searchParams.delete("code");
  url.searchParams.delete("token_hash");
  url.searchParams.delete("type");
  url.hash = "";
  const next = `${url.pathname}${url.search}`;
  window.history.replaceState(window.history.state, "", next);
}

async function readRecoverySession(
  supabase: ReturnType<typeof createClient>,
): Promise<RecoveryPhase> {
  const params = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const code = params.get("code");
  const tokenHash = params.get("token_hash") ?? hash.get("token_hash");
  const type = params.get("type") ?? hash.get("type");

  if (!linkFailed(params) && !linkFailed(hash)) {
    if (code) {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      const accessToken = data.session?.access_token;
      if (!error && accessToken && isRecoveryRedirect(data)) {
        const phase = openReset(accessToken);
        if (phase === "reset") clearRecoveryParams();
        return phase;
      }
    } else if (tokenHash && (type === "recovery" || type === "email")) {
      // verifyOtp issues this session with amr method "otp", not "recovery".
      const { data, error } = await supabase.auth.verifyOtp({
        type: "recovery",
        token_hash: tokenHash,
      });
      const accessToken = data.session?.access_token;
      if (!error && accessToken) {
        const phase = openReset(accessToken);
        if (phase === "reset") clearRecoveryParams();
        return phase;
      }
    }
  }

  const { data } = await supabase.auth.getSession();
  const accessToken = data.session?.access_token;
  if (accessToken && sessionMustStayOnReset(accessToken)) {
    clearRecoveryParams();
    return "reset";
  }
  return "expired";
}

function openRecoverySession(supabase: ReturnType<typeof createClient>) {
  if (!recoveryRead) {
    recoveryRead = readRecoverySession(supabase).finally(() => {
      recoveryRead = null;
    });
  }
  return recoveryRead;
}

export function ResetPassword() {
  const router = useRouter();
  const { signIn } = useMockAuth();
  const { locale } = useLocale();
  const copy = authCopy[locale];
  const chrome = chromeCopy[locale];
  const emailId = useId();
  const passwordId = useId();
  const confirmId = useId();
  const [phase, setPhase] = useState<Phase>("checking");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<AuthFieldError | null>(null);
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;
    void openRecoverySession(supabase).then((next) => {
      if (!cancelled) setPhase(next);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function onReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    const supabase = createClient();
    const { data: userData } = await supabase.auth.getUser();
    const email = userData.user?.email ?? "";
    if (!email) {
      setPending(false);
      setError("reset_failed");
      return;
    }
    const fieldError = passwordFieldError(password, confirmPassword, email);
    if (fieldError) {
      setPending(false);
      setError(fieldError);
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setPending(false);
      setError(mapSupabaseAuthError(updateError, "reset_failed"));
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) {
      setPending(false);
      setError(mapSupabaseAuthError(signInError, "reset_failed"));
      return;
    }
    clearRecovery();

    const next = await sessionFromSupabase(supabase);
    setPending(false);
    if (!next) {
      setError("reset_failed");
      return;
    }
    signIn(next);
    router.replace("/study");
  }

  async function onResend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setResetSent(false);
    const result = await sendRecoveryEmail(email, window.location.origin);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setResetSent(true);
  }

  return (
    <PageScroll className="home-light relative">
      <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-6 py-4">
          <p className="cursor-default text-xl font-bold tracking-tight text-accent-deep">
            {chrome.wordmark}
          </p>
          <LanguageToggle />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-6xl justify-center px-6 py-14">
        <section
          aria-busy={pending || phase === "checking"}
          className="w-full max-w-md rounded-lg border border-line bg-white p-6 sm:p-8"
        >
          <h1 className="text-2xl font-bold tracking-tight text-ink">{copy.resetTitle}</h1>

          {phase === "checking" ? (
            <div className="mt-6 flex justify-center">
              <PageSpinner />
              <span className="sr-only" role="status">
                {chrome.loading}
              </span>
            </div>
          ) : null}

          {phase === "expired" ? (
            <form className="mt-6 space-y-4" onSubmit={onResend} noValidate>
              <p className="text-sm text-muted">{copy.linkExpired}</p>
              <label className="block text-sm text-muted" htmlFor={emailId}>
                {copy.email}
                <input
                  id={emailId}
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={copy.emailPlaceholder}
                  className={fieldClassName}
                />
              </label>
              {error ? (
                <p className="text-sm font-bold text-[#ba0517]" role="alert">
                  {copy.errors[error]}
                </p>
              ) : null}
              {resetSent ? (
                <p className="text-sm text-ink" role="status">
                  {copy.resetSent}
                </p>
              ) : null}
              <button
                type="submit"
                disabled={pending}
                className="w-full cursor-pointer rounded-md bg-accent px-3 py-2.5 font-bold text-white hover:bg-[#014486] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
              >
                {copy.sendReset}
              </button>
            </form>
          ) : null}

          {phase === "reset" ? (
            <form className="mt-6 space-y-4" onSubmit={onReset} noValidate>
              <p className="text-sm text-muted">{copy.resetIntro}</p>
              <PasswordField
                id={passwordId}
                label={copy.newPassword}
                name="password"
                autoComplete="new-password"
                value={password}
                onChange={setPassword}
                visible={showPassword}
                onVisibleChange={setShowPassword}
                showLabel={copy.showPassword}
                hideLabel={copy.hidePassword}
                hint={copy.passwordHint}
              />
              <PasswordField
                id={confirmId}
                label={copy.confirmPassword}
                name="confirmPassword"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                visible={showPassword}
                onVisibleChange={setShowPassword}
                showLabel={copy.showPassword}
                hideLabel={copy.hidePassword}
              />
              {error ? (
                <p className="text-sm font-bold text-[#ba0517]" role="alert">
                  {copy.errors[error]}
                </p>
              ) : null}
              <button
                type="submit"
                disabled={pending}
                className="w-full cursor-pointer rounded-md bg-accent px-3 py-2.5 font-bold text-white hover:bg-[#014486] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
              >
                {copy.resetTitle}
              </button>
            </form>
          ) : null}
        </section>
      </main>
    </PageScroll>
  );
}
