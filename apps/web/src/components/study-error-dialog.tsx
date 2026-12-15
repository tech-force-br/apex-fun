"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { ButtonLabel } from "@/components/check-result";
import { useLocale } from "@/components/locale-provider";
import { studyCopy } from "@/lib/study-copy";

function CloseIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden>
      <path
        d="M4 4l8 8M12 4 4 12"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function trapTab(event: KeyboardEvent<HTMLDivElement>) {
  if (event.key !== "Tab") return;
  const items = [
    ...event.currentTarget.querySelectorAll<HTMLButtonElement>(
      "button:not([disabled])",
    ),
  ];
  if (items.length === 0) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  const inside = event.currentTarget.contains(active);
  if (event.shiftKey && (active === first || !inside)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (active === last || !inside)) {
    event.preventDefault();
    first.focus();
  }
}

/**
 * A failed save. The learner can retry the write, or close and stay on the card.
 * Retries in flight disable both buttons until the attempt settles.
 */
export function StudyErrorDialog({
  onRetry,
  onClose,
}: {
  onRetry: () => void;
  onClose: () => void;
}) {
  const { locale } = useLocale();
  const copy = studyCopy[locale];
  const retryRef = useRef<HTMLButtonElement>(null);
  const leavingRef = useRef(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    retryRef.current?.focus();
  }, []);

  function retry() {
    if (leavingRef.current) return;
    leavingRef.current = true;
    setBusy(true);
    onRetry();
  }

  function close() {
    if (leavingRef.current) return;
    leavingRef.current = true;
    onClose();
  }

  return createPortal(
    <div className="fixed inset-0 z-40 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-ink/40" aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="study-error-title"
        aria-describedby="study-error-body"
        className="relative w-full max-w-sm rounded-lg border border-line bg-white p-6"
        onKeyDown={trapTab}
      >
        <button
          type="button"
          onClick={close}
          aria-label={copy.close}
          className="absolute top-3 right-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-space hover:text-ink"
        >
          <CloseIcon />
        </button>
        <h2 id="study-error-title" className="pr-8 text-xl font-bold text-ink">
          {copy.errorTitle}
        </h2>
        <p id="study-error-body" className="mt-3 text-base leading-7 text-ink">
          {copy.errorBody}
        </p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={close}
            className="cursor-pointer rounded-md border border-line bg-white px-4 py-2.5 text-sm font-bold text-accent hover:bg-highlight disabled:opacity-100"
          >
            {copy.close}
          </button>
          <button
            ref={retryRef}
            type="button"
            disabled={busy}
            aria-busy={busy}
            onClick={retry}
            className="inline-flex cursor-pointer items-center justify-center rounded-md bg-accent px-4 py-2.5 text-sm font-bold text-white hover:bg-[#014486] disabled:opacity-100"
          >
            <ButtonLabel pending={busy}>{copy.tryAgain}</ButtonLabel>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
