import type { ReactNode } from "react";

export function RunSpinner() {
  return (
    <span
      className="inline-block size-3.5 shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent"
      aria-hidden="true"
    />
  );
}

/** Full-page loading spinner. Bigger than the inline button spinner. */
export function PageSpinner() {
  return (
    <span
      className="inline-block h-12 w-12 shrink-0 animate-spin rounded-full border-4 border-accent border-r-transparent"
      aria-hidden="true"
    />
  );
}

/** Keeps the label width and shows a spinner in its place. */
export function ButtonLabel({
  pending,
  children,
}: {
  pending: boolean;
  children: ReactNode;
}) {
  return (
    <span className="inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
      <span className={pending ? "invisible" : undefined}>{children}</span>
      {pending ? <RunSpinner /> : null}
    </span>
  );
}

export function CheckResult({
  passed,
  unavailable,
  message,
  log,
  logLabel,
}: {
  passed: boolean;
  unavailable: boolean;
  message: string;
  log: string;
  logLabel: string;
}) {
  const tone = unavailable
    ? "text-muted"
    : passed
      ? "text-done"
      : "text-[#ba0517]";

  return (
    <div className="space-y-3" role="status">
      {message ? (
        <p className={`text-sm font-bold whitespace-pre-line ${tone}`}>{message}</p>
      ) : null}
      {log ? (
        <div>
          <p className="text-xs font-medium tracking-wide text-muted uppercase">
            {logLabel}
          </p>
          <pre className="mt-1.5 max-h-40 overflow-auto rounded-md border border-line bg-white px-3 py-2 font-mono text-xs whitespace-pre-wrap text-ink">
            {log}
          </pre>
        </div>
      ) : null}
    </div>
  );
}
