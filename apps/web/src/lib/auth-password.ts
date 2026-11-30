import type { Locale } from "@/lib/locale";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LETTER = /\p{L}/u;
const NUMBER = /\p{N}/u;

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX_BYTES = 72;
export const NAME_MAX = 80;

export type AuthFieldError =
  | "missing_name"
  | "name_too_long"
  | "invalid_name"
  | "missing_email"
  | "invalid_email"
  | "missing_password"
  | "password_short"
  | "password_long"
  | "password_weak"
  | "password_is_email"
  | "password_mismatch"
  | "email_taken"
  | "email_not_confirmed"
  | "invalid_code"
  | "wrong_sign_in"
  | "rate_limited"
  | "recovery_failed"
  | "reset_failed"
  | "unavailable";

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function emailFieldError(email: string): AuthFieldError | null {
  const clean = normalizeEmail(email);
  if (!clean) return "missing_email";
  if (clean.length > 254 || !EMAIL_PATTERN.test(clean)) return "invalid_email";
  return null;
}

export function passwordByteLength(password: string) {
  return new TextEncoder().encode(password).length;
}

export function passwordFieldError(
  password: string,
  confirmPassword?: string,
  email?: string,
): AuthFieldError | null {
  if (!password) return "missing_password";
  if (password.length < PASSWORD_MIN) return "password_short";
  if (passwordByteLength(password) > PASSWORD_MAX_BYTES) return "password_long";
  if (!LETTER.test(password) || !NUMBER.test(password)) return "password_weak";
  if (email && password.toLowerCase() === normalizeEmail(email)) return "password_is_email";
  if (confirmPassword !== undefined && confirmPassword !== password) {
    return "password_mismatch";
  }
  return null;
}

/** Shared by the form and the server action. */
export function accountFieldError(input: {
  name?: string;
  email: string;
  password: string;
  confirmPassword?: string;
  language?: Locale;
  requireName?: boolean;
}): AuthFieldError | null {
  if (input.requireName) {
    const name = input.name?.trim() ?? "";
    if (!name) return "missing_name";
    if (name.length > NAME_MAX) return "name_too_long";
    if (/[\u0000-\u001F\u007F]/.test(name)) return "invalid_name";
  }

  const emailError = emailFieldError(input.email);
  if (emailError) return emailError;
  const email = normalizeEmail(input.email);

  const passwordError = passwordFieldError(input.password, input.confirmPassword, email);
  if (passwordError) return passwordError;

  if (input.language && input.language !== "en" && input.language !== "pt-BR") {
    return "unavailable";
  }

  return null;
}

export function mapSupabaseAuthError(
  error: { code?: string; status?: number; message?: string },
  fallback: AuthFieldError,
): AuthFieldError {
  const code = error.code ?? "";
  const status = error.status ?? 0;
  const message = (error.message ?? "").toLowerCase();
  if (code === "over_request_rate_limit" || status === 429) return "rate_limited";
  if (code === "email_not_confirmed") return "email_not_confirmed";
  if (
    code === "user_already_exists" ||
    code === "email_exists" ||
    message.includes("already registered")
  ) {
    return "email_taken";
  }
  if (code === "otp_expired" || code === "otp_disabled") return "invalid_code";
  return fallback;
}
