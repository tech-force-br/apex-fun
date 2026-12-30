"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/components/locale-provider";
import { PageSpinner } from "@/components/check-result";
import { useUnlockAll } from "@/lib/student-view";
import { getCard, getModule, getTopic, type CurriculumModule } from "@/lib/curriculum";
import { chromeCopy } from "@/lib/locale";
import { studyCopy } from "@/lib/study-copy";
import {
  resolveStudyTarget,
  type StudyDepth,
  type StudyTarget,
} from "@/lib/study-route";
import { useFinishedCards, usePinnedCardId } from "@/lib/study-progress";

export type StudyGate = StudyTarget & {
  finished: ReadonlySet<string>;
  unlockAll: boolean;
};

/**
 * Full-page spinner for a genuine study wait: the refresh/session restore in
 * `SignedInFrame`, and the rare case a study gate has not resolved a step yet.
 *
 * Do not add an `app/study/loading.tsx` that renders this. A route `loading.tsx`
 * wraps every nested `/study` segment, so a client navigation whose target
 * segment is not prefetched (for example map → module → map → module) flashes
 * this full-page spinner. On a click the only spinner is the small one on the
 * module or topic card. `SignedInFrame` already covers the refresh case.
 */
export function StudyPending() {
  const { locale } = useLocale();

  return (
    <main
      className="relative flex flex-1 items-center justify-center px-6 py-12"
      aria-busy="true"
    >
      <PageSpinner />
      <span className="sr-only" role="status">
        {chromeCopy[locale].loading}
      </span>
    </main>
  );
}

export function StudyCurriculumError() {
  const { locale } = useLocale();

  return (
    <main className="relative flex flex-1 items-center justify-center px-6 py-12">
      <p className="text-sm text-muted">{studyCopy[locale].loadFailed}</p>
    </main>
  );
}

export function useStudyGate(
  modules: CurriculumModule[],
  ids: {
    moduleId: string;
    topicId?: string;
    cardId?: string;
  },
): StudyGate {
  const router = useRouter();
  const finished = useFinishedCards();
  const pinnedCardId = usePinnedCardId();
  const unlockAll = useUnlockAll();
  const selected = getModule(ids.moduleId, modules);
  const topic =
    ids.topicId === undefined ? undefined : getTopic(selected, ids.topicId);
  const topicIndex =
    ids.topicId === undefined || !selected
      ? undefined
      : selected.topics.findIndex((item) => item.id === ids.topicId);
  const card =
    ids.cardId === undefined ? undefined : getCard(topic, ids.cardId);
  const cardIndex =
    ids.cardId === undefined || !topic
      ? undefined
      : topic.cards.findIndex((item) => item.id === ids.cardId);
  const depth: StudyDepth = ids.cardId
    ? "card"
    : ids.topicId
      ? "topic"
      : "module";
  const target = resolveStudyTarget({
    selected,
    topic,
    topicIndex,
    card,
    cardIndex,
    finished,
    depth,
    unlockAll,
    pinnedCardId,
  });
  const redirectHref = target.status === "redirect" ? target.href : null;

  useEffect(() => {
    if (redirectHref) router.replace(redirectHref);
  }, [redirectHref, router]);

  return { ...target, finished, unlockAll };
}
