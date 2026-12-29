"use client";

import { useState } from "react";
import { ButtonLabel } from "@/components/check-result";
import { useLocale } from "@/components/locale-provider";
import { studyCopy } from "@/lib/study-copy";
import { useProgressActions } from "@/lib/study-progress";

/**
 * Owner-only reset.
 * On the study map (`/study`, the modules page) it clears the account's whole
 * progress. On a module page it clears that module only. Either way it acts on
 * the signed-in user through the reset server action right away, with no
 * confirmation step and no result message: the reset progress UI is the
 * feedback. While the reset is in flight the button shows a spinner and does
 * not accept a click.
 */
export function StudyResetProgress({ moduleId }: { moduleId?: string }) {
  const { locale } = useLocale();
  const copy = studyCopy[locale];
  const { reset } = useProgressActions();
  const [pending, setPending] = useState(false);
  const label = moduleId ? copy.resetModule : copy.resetProgress;

  async function run() {
    if (pending) return;
    setPending(true);
    try {
      await reset(moduleId);
    } catch {
      // The progress UI stays as it was. Nothing to report.
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void run()}
      disabled={pending}
      aria-busy={pending}
      className={`inline-flex cursor-pointer items-center justify-center rounded-md border border-accent px-3 py-1.5 text-sm font-bold text-accent hover:bg-highlight disabled:opacity-100 ${
        pending ? "pointer-events-none" : ""
      }`}
    >
      <ButtonLabel pending={pending}>{label}</ButtonLabel>
    </button>
  );
}
