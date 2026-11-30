"use client";

import { useId, useState, type FormEvent } from "react";
import { PasswordField } from "@/components/password-field";
import { SegmentedControl } from "@/components/segmented-control";
import { useLocale } from "@/components/locale-provider";
import { registerAccount } from "@/lib/auth-actions";
import { authCopy } from "@/lib/auth-copy";
import {
  accountFieldError,
  emailFieldError,
  mapSupabaseAuthError,
  normalizeEmail,
  type AuthFieldError,
} from "@/lib/auth-password";
import { sendRecoveryEmail } from "@/lib/auth-recovery";
import { createClient } from "@/lib/supabase/client";

const fieldClassName =
  "mt-1.5 w-full rounded-md border border-line bg-white px-3 py-2.5 text-ink outline-none placeholder:text-muted/80 focus:border-accent focus:ring-2 focus:ring-accent/30";

type AuthStep = "signup" | "signin" | "forgot" | "confirm";

export function AuthCard() {
  const { locale } = useLocale();
  const copy = authCopy[locale];
  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const confirmId = useId();
  const codeId = useId();
  const [step, setStep] = useState<AuthStep>("signup");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [emailSent, setEmailSent] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<AuthFieldError | null>(null);
  const [resetSent, setResetSent] = useState(false);

  function clearStatus() {
    setError(null);
    setResetSent(false);
    setCodeSent(false);
  }

  function showCodeStep(sent = true) {
    setStep("confirm");
    setPassword("");
    setConfirmPassword("");
    setCode("");
    setEmailSent(sent);
    clearStatus();
  }

  async function signInWithPassword() {
    const emailError = emailFieldError(email);
    if (emailError) {
      setError(emailError);
      return;
    }
    if (!password) {
      setError("missing_password");
      return;
    }

    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: normalizeEmail(email),
      password,
    });
    if (signInError) {
      const mapped = mapSupabaseAuthError(signInError, "wrong_sign_in");
      if (mapped === "email_not_confirmed") {
        showCodeStep();
        return;
      }
      setError(mapped);
    }
  }

  async function confirmEmailCode() {
    const token = code.replace(/\D/g, "");
    if (token.length !== 6) {
      setError("invalid_code");
      return;
    }
    const supabase = createClient();
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email: normalizeEmail(email),
      token,
      type: "signup",
    });
    if (verifyError) setError(mapSupabaseAuthError(verifyError, "invalid_code"));
  }

  async function resendSignupCode() {
    setPending(true);
    clearStatus();
    const supabase = createClient();
    const { error: resendError } = await supabase.auth.resend({
      type: "signup",
      email: normalizeEmail(email),
    });
    setPending(false);
    if (resendError) {
      setError(mapSupabaseAuthError(resendError, "recovery_failed"));
      return;
    }
    setEmailSent(true);
    setCodeSent(true);
  }

  async function sendReset() {
    const result = await sendRecoveryEmail(email, window.location.origin);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setResetSent(true);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    clearStatus();

    try {
      if (step === "confirm") {
        await confirmEmailCode();
      } else if (step === "forgot") {
        await sendReset();
      } else if (step === "signin") {
        await signInWithPassword();
      } else {
        const fieldError = accountFieldError({
          name,
          email,
          password,
          confirmPassword,
          language: locale,
          requireName: true,
        });
        if (fieldError) {
          setError(fieldError);
        } else {
          const created = await registerAccount({
            name,
            email,
            password,
            confirmPassword,
            language: locale,
          });
          if (!created.ok) setError(created.error);
          else {
            showCodeStep(created.emailSent);
            if (!created.emailSent) setError(created.notice);
          }
        }
      }
    } finally {
      setPending(false);
    }
  }

  const title =
    step === "confirm"
      ? copy.confirmTitle
      : step === "forgot"
        ? copy.forgotPassword
        : step === "signin"
          ? copy.signIn
          : copy.signUp;

  const submitLabel =
    step === "confirm"
      ? copy.submitCode
      : step === "forgot"
        ? copy.sendReset
        : step === "signup"
          ? copy.submitSignUp
          : copy.submitSignIn;

  return (
    <section
      id="account"
      aria-busy={pending}
      className="relative z-10 w-full max-w-md scroll-mt-24 rounded-lg border border-line bg-white p-6 sm:p-8"
    >
      <h2 className="text-2xl font-bold tracking-tight text-ink">{title}</h2>

      {step === "confirm" ? (
        <p className="mt-3 text-sm text-muted">
          {(emailSent ? copy.confirmIntro : copy.confirmNeedCode).replace(
            "{email}",
            normalizeEmail(email),
          )}
        </p>
      ) : step === "forgot" ? (
        <p className="mt-3 text-sm text-muted">{copy.forgotIntro}</p>
      ) : (
        <SegmentedControl
          className="mt-6"
          aria-label={copy.accountTabs}
          disabled={pending}
          value={step}
          onChange={(next) => {
            setStep(next);
            clearStatus();
          }}
          options={[
            { value: "signup" as const, label: copy.signUp },
            { value: "signin" as const, label: copy.signIn },
          ]}
        />
      )}

      <form className="mt-6 space-y-4" onSubmit={onSubmit} noValidate>
        {step === "confirm" ? (
          <label className="block text-sm text-muted" htmlFor={codeId}>
            {copy.code}
            <input
              id={codeId}
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              className={fieldClassName}
            />
          </label>
        ) : null}

        {step === "signup" ? (
          <label className="block text-sm text-muted" htmlFor={nameId}>
            {copy.name}
            <input
              id={nameId}
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={fieldClassName}
            />
          </label>
        ) : null}

        {step !== "confirm" ? (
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
        ) : null}

        {step === "signup" || step === "signin" ? (
          <PasswordField
            id={passwordId}
            label={copy.password}
            name="password"
            autoComplete={step === "signup" ? "new-password" : "current-password"}
            value={password}
            onChange={setPassword}
            visible={showPassword}
            onVisibleChange={setShowPassword}
            showLabel={copy.showPassword}
            hideLabel={copy.hidePassword}
            hint={step === "signup" ? copy.passwordHint : undefined}
          />
        ) : null}

        {step === "signup" ? (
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
        ) : null}

        {error === "email_taken" ? (
          <div role="alert" className="space-y-3">
            <p className="text-sm font-bold text-[#ba0517]">{copy.emailTaken}</p>
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                setStep("forgot");
                setPending(true);
                clearStatus();
                void sendReset().finally(() => setPending(false));
              }}
              className="w-full cursor-pointer rounded-md border border-line bg-white px-3 py-2.5 font-bold text-ink hover:bg-space focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
            >
              {copy.sendRecovery}
            </button>
          </div>
        ) : error ? (
          <p className="text-sm font-bold text-[#ba0517]" role="alert">
            {copy.errors[error]}
          </p>
        ) : null}

        {resetSent ? (
          <p className="text-sm text-ink" role="status">
            {copy.resetSent}
          </p>
        ) : null}

        {codeSent ? (
          <p className="text-sm text-ink" role="status">
            {copy.codeSent}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="w-full cursor-pointer rounded-md bg-accent px-3 py-2.5 font-bold text-white hover:bg-[#014486] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
        >
          {submitLabel}
        </button>
      </form>

      {step === "confirm" ? (
        <div className="mt-4 flex flex-col items-start gap-3">
          <button
            type="button"
            disabled={pending}
            className="cursor-pointer text-sm font-bold text-accent-deep hover:text-accent disabled:opacity-60"
            onClick={() => void resendSignupCode()}
          >
            {copy.resendCode}
          </button>
          <button
            type="button"
            className="cursor-pointer text-sm font-bold text-accent-deep hover:text-accent"
            onClick={() => {
              setStep("signup");
              clearStatus();
            }}
          >
            {copy.differentEmail}
          </button>
        </div>
      ) : null}

      {step === "forgot" ? (
        <button
          type="button"
          className="mt-4 cursor-pointer text-sm font-bold text-accent-deep hover:text-accent"
          onClick={() => {
            setStep("signin");
            clearStatus();
          }}
        >
          {copy.backToSignIn}
        </button>
      ) : null}
      {step === "signin" ? (
        <button
          type="button"
          className="mt-4 cursor-pointer text-sm font-bold text-accent-deep hover:text-accent"
          onClick={() => {
            setStep("forgot");
            clearStatus();
          }}
        >
          {copy.forgotPassword}
        </button>
      ) : null}
    </section>
  );
}
