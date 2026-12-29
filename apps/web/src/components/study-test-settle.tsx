"use client";

import { useState } from "react";
import { ButtonLabel } from "@/components/check-result";
import { useLocale } from "@/components/locale-provider";
import type { CurriculumModule } from "@/lib/curriculum";
import { studyCopy } from "@/lib/study-copy";
import { useProgressActions } from "@/lib/study-progress";

/**
 * Owner-only testing aid on the topics page.
 * "Complete module" fills the signed-in owner's account with progress so the
 * Continue on this module's last card passes the 90% line. "Fail module" fills
 * it so that Continue misses and the module restarts. Either way the rows are
 * written through the settle-test server action and the open page updates to
 * match. While a write is in flight both buttons show a spinner and do not
 * accept a click. A module with no exercise cards is always complete, so "Fail
 * module" cannot miss it.
 */
export function StudyTestSettle({ module }: { module: CurriculumModule }) {
  const { locale } = useLocale();
  const copy = studyCopy[locale];
  const { settleTest } = useProgressActions();
  const [pending, setPending] = useState<"pass" | "fail" | null>(null);

  async function run(pass: boolean) {
    if (pending) return;
    setPending(pass ? "pass" : "fail");
    try {
      await settleTest(module, pass);
    } catch {
      // The progress UI stays as it was. Nothing to report.
    } finally {
      setPending(null);
    }
  }

  const buttonClass = (busy: boolean) =>
    `inline-flex cursor-pointer items-center justify-center rounded-md border px-3 py-1.5 text-sm font-bold hover:bg-highlight disabled:opacity-100 ${
      busy ? "pointer-events-none" : ""
    }`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => void run(true)}
        disabled={pending !== null}
        aria-busy={pending === "pass"}
        className={`${buttonClass(pending === "pass")} border-done text-done`}
      >
        <ButtonLabel pending={pending === "pass"}>{copy.completeModule}</ButtonLabel>
      </button>
      <button
        type="button"
        onClick={() => void run(false)}
        disabled={pending !== null}
        aria-busy={pending === "fail"}
        className={`${buttonClass(pending === "fail")} border-[#ba0517] text-[#ba0517]`}
      >
        <ButtonLabel pending={pending === "fail"}>{copy.failModule}</ButtonLabel>
      </button>
    </div>
  );
}
