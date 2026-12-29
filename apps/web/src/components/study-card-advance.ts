"use client";

import {
  cardForward,
  drillBack,
  drillForward,
} from "@/components/study-drill-transition";
import type { ConfettiOrigin } from "@/components/study-confetti";
import { markTopicProgressMotion } from "@/components/study-topic-progress";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  lastCardFinished,
  type CurriculumModule,
  type Topic,
} from "@/lib/curriculum";
import type { ModuleScore } from "@/lib/module-score";
import { useProgressActions, useReachedIndex } from "@/lib/study-progress";
import { theoryAdvance } from "@/lib/study-route";

/** Same length as the topic-bar width ease, so 100% is visible before the modal. */
const MODULE_RESULT_DELAY_MS = 500;

export type Advance = {
  label: string;
  tone: "continue" | "next";
  /** True from the click until the write fails or the next button is ready. */
  busy: boolean;
  /** Resolves when this click failed, or when a new button is ready. A navigation leaves it pending so the button stays locked. */
  run: (at: ConfettiOrigin) => Promise<void>;
};

/** Confetti for this card, and the module dialog once the delay has elapsed. */
export type CardFinish = {
  burst?: ConfettiOrigin;
  result?: {
    score: ModuleScore;
    onModuleList: () => void;
    onRestart: () => void;
    onDismiss: () => void;
  };
  /** A failed Continue write. The card stays put until the learner retries or closes. */
  error?: {
    retry: () => void;
    onClose: () => void;
  };
};

/**
 * What this card is doing after Continue on its last card.
 * The bar stays at 100% for every phase. Dismissed keeps that pose without the dialog.
 */
type Phase =
  | {
      kind: "next";
      href: string;
      label: string;
      origin: ConfettiOrigin;
      transitionTypes: string[];
    }
  | { kind: "filling"; origin: ConfettiOrigin; score: ModuleScore }
  | { kind: "result"; origin: ConfettiOrigin; score: ModuleScore }
  | { kind: "dismissed"; origin: ConfettiOrigin };

/**
 * Continue fires a confetti burst from the button only when the write passed.
 * A topic completion (`next`) is always a pass. A module settle (`filling`/
 * `result`) passes only when the 90% line was met, so a miss shows no confetti.
 */
function burstForPhase(phase: Phase | null): ConfettiOrigin | undefined {
  if (!phase) return undefined;
  if (phase.kind === "next") return phase.origin;
  if (phase.kind === "filling" || phase.kind === "result") {
    return phase.score.passed ? phase.origin : undefined;
  }
  return undefined;
}

export function useCardAdvance({
  selected,
  topic,
  topicIndex,
  cardId,
  cardIndex,
  finished,
  copy,
}: {
  selected: CurriculumModule;
  topic: Topic;
  topicIndex: number;
  cardId: string;
  cardIndex: number;
  finished: ReadonlySet<string>;
  copy: { continue: string; nextTopic: string };
}): {
  lastFinished: boolean;
  advance: Advance | undefined;
  finish: CardFinish | undefined;
} {
  const router = useRouter();
  const reached = useReachedIndex(topic.id);
  const { finish: finishCard, settleModule, clearPin } = useProgressActions();
  const [phase, setPhase] = useState<Phase | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const busyRef = useRef(false);
  const phaseRef = useRef<Phase | null>(null);
  const retryRef = useRef<(() => void) | null>(null);
  const startedFor = useRef<string | null>(null);
  const cardIdRef = useRef(cardId);
  const settleRef = useRef(settleModule);
  const clearPinRef = useRef(clearPin);
  const live = useRef(true);
  const releaseHold = useRef<(() => void) | null>(null);

  useEffect(() => {
    cardIdRef.current = cardId;
    settleRef.current = settleModule;
    clearPinRef.current = clearPin;
  }, [cardId, settleModule, clearPin]);

  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
      releaseHold.current?.();
      releaseHold.current = null;
    };
  }, []);

  function holdUntilLeave() {
    return new Promise<void>((resolve) => {
      releaseHold.current = resolve;
    });
  }

  function startBusy() {
    if (busyRef.current) return false;
    busyRef.current = true;
    setBusy(true);
    return true;
  }

  function stopBusy() {
    if (!busyRef.current) return;
    busyRef.current = false;
    setBusy(false);
  }

  function show(next: Phase) {
    phaseRef.current = next;
    setPhase(next);
    if (next.kind === "next") stopBusy();
  }

  /** A failed write. Keep the button ready and arm a retry for the popup. */
  function fail(retry: () => void) {
    retryRef.current = retry;
    startedFor.current = null;
    setFailed(true);
    stopBusy();
  }

  useEffect(() => {
    return () => {
      clearPinRef.current(cardIdRef.current);
    };
  }, []);

  useEffect(() => {
    if (phase?.kind !== "filling") return;
    const { origin, score } = phase;
    const timer = window.setTimeout(() => {
      const next: Phase = { kind: "result", origin, score };
      phaseRef.current = next;
      setPhase(next);
    }, MODULE_RESULT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const destination = theoryAdvance(
    selected,
    topic,
    topicIndex,
    cardIndex,
    finished,
    copy,
  );

  let advance: Advance | undefined;
  if (
    phase?.kind === "filling" ||
    phase?.kind === "result" ||
    phase?.kind === "dismissed"
  ) {
    advance = undefined;
  } else if (phase?.kind === "next") {
    const href = phase.href;
    const transitionTypes = phase.transitionTypes;
    advance = {
      label: phase.label,
      tone: "next",
      busy,
      run: () => {
        if (!startBusy()) return Promise.resolve();
        router.push(href, { transitionTypes });
        return holdUntilLeave();
      },
    };
  } else if (destination?.completesTopic && destination.next === "result") {
    advance = {
      label: copy.continue,
      tone: "continue",
      busy,
      run: (origin) => {
        if (startedFor.current === cardId || !startBusy()) return Promise.resolve();
        startedFor.current = cardId;
        const moduleAtClick = selected;
        const cardAtClick = cardId;
        return (async () => {
          const result = await settleRef.current(moduleAtClick, cardAtClick);
          if (!live.current) {
            clearPinRef.current(cardAtClick);
            return;
          }
          if (result.outcome === "error") {
            fail(() => advance?.run(origin));
          } else if (result.outcome === "denied") {
            startedFor.current = null;
            stopBusy();
          } else {
            show({ kind: "filling", origin, score: result.score });
          }
        })();
      },
    };
  } else if (destination?.completesTopic) {
    const href = destination.href;
    const nextLabel = destination.nextLabel;
    advance = {
      label: copy.continue,
      tone: "continue",
      busy,
      run: (origin) => {
        if (startedFor.current === cardId || !startBusy()) return Promise.resolve();
        startedFor.current = cardId;
        return (async () => {
          const outcome = await finishCard(cardId);
          if (!live.current) return;
          if (outcome === "error") {
            fail(() => advance?.run(origin));
            return;
          }
          if (outcome === "denied") {
            startedFor.current = null;
            stopBusy();
            return;
          }
          show({
            kind: "next",
            href,
            label: nextLabel,
            origin,
            transitionTypes: drillForward,
          });
        })();
      },
    };
  } else if (destination) {
    const href = destination.href;
    advance = {
      label: copy.continue,
      tone: "continue",
      busy,
      run: () => {
        if (startedFor.current === cardId || !startBusy()) return Promise.resolve();
        startedFor.current = cardId;
        const motion = {
          fromIndex: cardIndex,
          toIndex: cardIndex + 1,
          reached,
          cardCount: topic.cards.length,
          lastFinished: lastCardFinished(topic, finished),
        };
        return (async () => {
          const outcome = await finishCard(cardId);
          if (!live.current) return;
          if (outcome === "error") {
            fail(() => advance?.run({ x: 0, y: 0 }));
            return;
          }
          if (outcome === "denied") {
            startedFor.current = null;
            stopBusy();
            return;
          }
          markTopicProgressMotion(motion);
          router.push(href, { transitionTypes: cardForward });
          await holdUntilLeave();
        })();
      },
    };
  } else if (busy) {
    // The card is mid-write but has no destination for this render (for example
    // a retry that has not resolved yet). Keep the button locked with a promise
    // that never settles, so StudyAdvanceBar's `.then` cannot re-enable it.
    advance = {
      label: copy.continue,
      tone: "continue",
      busy: true,
      run: () => new Promise(() => {}),
    };
  }

  const finish: CardFinish | undefined =
    failed || phase
      ? {
          burst: burstForPhase(phase),
          result:
            phase?.kind === "result"
              ? {
                  score: phase.score,
                  onModuleList: () =>
                    router.push("/study", { transitionTypes: drillBack }),
                  onRestart: () =>
                    router.push(`/study/${selected.id}`, {
                      transitionTypes: drillBack,
                    }),
                  onDismiss: () =>
                    show({ kind: "dismissed", origin: phase.origin }),
                }
              : undefined,
          error: failed
            ? {
                retry: () => {
                  const retry = retryRef.current;
                  retryRef.current = null;
                  setFailed(false);
                  retry?.();
                },
                onClose: () => {
                  retryRef.current = null;
                  setFailed(false);
                },
              }
            : undefined,
        }
      : undefined;

  return {
    lastFinished: lastCardFinished(topic, finished) || phase !== null,
    advance,
    finish,
  };
}
