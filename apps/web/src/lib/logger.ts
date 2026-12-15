import { appEnvironment } from "@/lib/app-environment";
import { createServiceClient } from "@/lib/supabase/service";

/**
 * Backend error log. Specs: specs/12-data-model.md
 *
 * Only errors are written for now. Every writer is server-side. The browser
 * cannot read or write `public.logs`. On the laptop (environment `local`) the
 * same error also goes to `console.error`.
 *
 * Logging must never break the request it is describing, so every path here
 * swallows its own failures and returns nothing.
 */

const ANON_LABEL = "anon";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A malformed id would fail the foreign key and drop the whole row, so drop it. */
function uuidOrNull(value: unknown): string | null {
  const id = clean(value);
  return id && UUID_PATTERN.test(id) ? id : null;
}

export type LogUser = {
  /** profiles.id of the account that triggered the error. */
  id?: string | null;
  /** Display name or email. When set, no lookup runs. Falls back to the profile, then `anon`. */
  label?: string | null;
};

export type LogErrorInput = {
  /** The backend path that returned the error, for example registerAccount. */
  source: string;
  /** Human-readable error text. */
  message: string;
  /** The thrown value, when there is one. Its stack is stored. */
  error?: unknown;
  /** Small jsonb bag. No secrets, keys, or student code. */
  context?: Record<string, unknown>;
  /** The user who triggered the log. A missing id writes `anon`. */
  user?: LogUser | null;
};

function clean(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/** Stack trace only, so it never duplicates `message`. Null when none. Specs: specs/12-data-model.md. */
function errorStack(error: unknown): string | null {
  if (error instanceof Error) return clean(error.stack);
  if (error && typeof error === "object" && "stack" in error) {
    const stack = (error as { stack?: unknown }).stack;
    return clean(stack);
  }
  return null;
}

function errorMessage(error: unknown): string | null {
  if (error instanceof Error) return clean(error.message);
  if (typeof error === "string") return clean(error);
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;
    return clean(message);
  }
  return null;
}

/**
 * Next marks its own control flow with a thrown value that carries `digest`
 * (redirects, notFound, and the "Dynamic server usage" signal that turns a
 * route dynamic). Those are not backend errors. Logging them would also fail a
 * static build, because Next treats a `console.error` during prerender as fatal.
 */
function isNextControlFlow(error: unknown): boolean {
  if (error == null || typeof error !== "object") return false;
  if ("digest" in error) return true;
  const message = errorMessage(error) ?? "";
  return (
    message.includes("Dynamic server usage") ||
    message.includes("NEXT_REDIRECT") ||
    message.includes("NEXT_NOT_FOUND")
  );
}

/** Fills `source` and the message from the thrown value when they are blank. */
function resolve(source: string, message: string, error: unknown) {
  const cleanSource = clean(source) ?? "unknown";
  const chosen = clean(message) ?? errorMessage(error) ?? "Unknown error";
  return { source: cleanSource, message: chosen };
}

/**
 * Last-resort label lookup. Every call here costs two round-trips, so callers
 * that already hold the session name or email should pass `label` instead.
 */
async function resolveUserLabel(user: LogUser): Promise<string> {
  const direct = clean(user.label);
  if (direct) return direct;
  const id = uuidOrNull(user.id);
  if (!id) return ANON_LABEL;

  const service = createServiceClient();
  if (!service) return ANON_LABEL;

  try {
    const [{ data: authData }, { data: profile, error: profileError }] = await Promise.all([
      service.auth.admin.getUserById(id),
      service.from("profiles").select("email").eq("id", id).maybeSingle(),
    ]);
    if (profileError) return ANON_LABEL;

    const metadata = authData?.user?.user_metadata as { name?: unknown } | undefined;
    const name = clean(metadata?.name);
    if (name) return name;

    const email =
      clean((profile as { email?: unknown } | null)?.email) ??
      clean(authData?.user?.email);
    if (email) return email;
  } catch {
    return ANON_LABEL;
  }
  return ANON_LABEL;
}

/**
 * Write one error row. Server only. Never throws.
 * Returns true when the row was stored.
 */
export async function logError(input: LogErrorInput): Promise<boolean> {
  // Next's own control flow is not a backend error. Skip it before any write
  // or console output, so a prerender is not polluted or failed.
  if (isNextControlFlow(input.error)) return false;

  const { source, message } = resolve(input.source, input.message, input.error);
  const level = "error" as const;
  const environment = appEnvironment();

  if (environment === "local") {
    // Local keeps a readable copy in the terminal next to the server logs.
    if (input.error instanceof Error) {
      console.error(`[${source}] ${message}`, input.error);
    } else {
      console.error(`[${source}] ${message}`, input.error ?? "");
    }
  }

  const service = createServiceClient();
  if (!service) return false;

  try {
    const user = input.user ?? null;
    const userId = uuidOrNull(user?.id);
    const userLabel = user ? await resolveUserLabel(user) : ANON_LABEL;

    const { error } = await service.from("logs").insert({
      environment,
      level,
      user_id: userId,
      user_label: userLabel,
      source,
      stack: errorStack(input.error),
      context: input.context ?? {},
      message,
    });
    return !error;
  } catch {
    return false;
  }
}
