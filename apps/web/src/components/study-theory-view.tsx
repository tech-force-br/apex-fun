"use client";

import Link from "next/link";
import { drillBack, StudyLessonTransition } from "@/components/study-drill-transition";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ButtonLabel } from "@/components/check-result";
import { CodeEditor } from "@/components/code-editor";
import { useLocale } from "@/components/locale-provider";
import {
  useCardAdvance,
  type Advance,
  type CardFinish,
} from "@/components/study-card-advance";
import { ConfettiBurst } from "@/components/study-confetti";
import { ModuleResultDialog } from "@/components/study-module-result";
import { StudyErrorDialog } from "@/components/study-error-dialog";
import { TopicProgress } from "@/components/study-topic-progress";
import { RichTextView } from "@/components/rich-text-view";
import type { CurriculumModule, TheoryCard, Topic } from "@/lib/curriculum";
import type { Locale } from "@/lib/locale";
import { studyCopy } from "@/lib/study-copy";

const continueClass =
  "max-w-full cursor-pointer rounded-md bg-accent px-4 py-2.5 text-left text-sm font-bold text-white hover:bg-[#014486]";

const nextTopicClass =
  "max-w-full cursor-pointer rounded-md border border-accent bg-white px-4 py-2.5 text-left text-sm font-bold text-accent hover:bg-highlight";

export function StudyAdvanceBar({ advance }: { advance: Advance }) {
  const [locked, setLocked] = useState(false);
  const lockedRef = useRef(false);
  const live = useRef(true);
  const pending = locked || advance.busy;

  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
    };
  }, []);

  function onClick(event: MouseEvent<HTMLButtonElement>) {
    if (lockedRef.current || advance.busy) {
      event.preventDefault();
      return;
    }
    lockedRef.current = true;
    const rect = event.currentTarget.getBoundingClientRect();
    // Paint the spinner and disabled button before the server action.
    // That action runs in a transition, which would otherwise defer this update
    // until the click has already finished.
    flushSync(() => setLocked(true));
    void advance
      .run({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      })
      .then(() => {
        if (!live.current) return;
        lockedRef.current = false;
        setLocked(false);
      });
  }

  return (
    <div className="study-card-advance pointer-events-none fixed inset-x-0 bottom-[calc(var(--site-footer-overlap,0px)+1rem)] z-20 flex justify-center px-6 md:pointer-events-auto md:static md:z-auto md:shrink-0 md:px-0 md:pt-4">
      <button
        type="button"
        disabled={pending}
        aria-busy={pending}
        onClick={onClick}
        className={`${advance.tone === "next" ? nextTopicClass : continueClass} ${
          pending ? "pointer-events-none" : "pointer-events-auto"
        } disabled:opacity-100`}
      >
        <ButtonLabel pending={pending}>{advance.label}</ButtonLabel>
      </button>
    </div>
  );
}

export function StudyCardColumn({
  backHref,
  backLabel,
  topicId,
  cardId,
  cardIndex,
  cardCount,
  progressLabel,
  lastFinished,
  advance,
  finish,
  children,
}: {
  backHref: string;
  backLabel: string;
  topicId: string;
  cardId: string;
  cardIndex: number;
  cardCount: number;
  progressLabel: string;
  lastFinished: boolean;
  advance: Advance | undefined;
  finish?: CardFinish;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col md:min-h-0 md:flex-1">
      <main
        className={`w-full md:min-h-0 md:flex-1 md:overflow-y-auto ${
          advance ? "pb-28 md:pb-0" : ""
        }`}
      >
        <Link
          href={backHref}
          transitionTypes={drillBack}
          className="study-card-back cursor-pointer text-sm text-muted hover:text-accent"
        >
          ← {backLabel}
        </Link>
        <TopicProgress
          topicId={topicId}
          cardId={cardId}
          cardIndex={cardIndex}
          cardCount={cardCount}
          label={progressLabel}
          lastFinished={lastFinished}
        />
        <StudyLessonTransition>
          <div className="study-lesson">{children}</div>
        </StudyLessonTransition>
      </main>
      {advance ? <StudyAdvanceBar advance={advance} /> : null}
      {finish?.burst ? <ConfettiBurst origin={finish.burst} /> : null}
      {finish?.result ? (
        <ModuleResultDialog
          score={finish.result.score}
          onModuleList={finish.result.onModuleList}
          onRestart={finish.result.onRestart}
          onDismiss={finish.result.onDismiss}
        />
      ) : null}
      {finish?.error ? (
        <StudyErrorDialog onRetry={finish.error.retry} onClose={finish.error.onClose} />
      ) : null}
    </div>
  );
}

export function StudyTheoryView({
  selected,
  topic,
  topicIndex,
  card,
  cardIndex,
  finished,
}: {
  selected: CurriculumModule;
  topic: Topic;
  topicIndex: number;
  card: TheoryCard;
  cardIndex: number;
  finished: ReadonlySet<string>;
}) {
  const { locale } = useLocale();
  const copy = studyCopy[locale];
  const { lastFinished, advance, finish } = useCardAdvance({
    selected,
    topic,
    topicIndex,
    cardId: card.id,
    cardIndex,
    finished,
    copy,
  });

  return (
    <StudyCardColumn
      backHref={`/study/${selected.id}`}
      backLabel={selected.names[locale]}
      topicId={topic.id}
      cardId={card.id}
      cardIndex={cardIndex}
      cardCount={topic.cards.length}
      progressLabel={copy.topicProgress}
      lastFinished={lastFinished}
      advance={advance}
      finish={finish}
    >
      <div className="mt-4 rounded-lg border border-line bg-white px-5 py-5 sm:px-6 [&>:first-child]:mt-0">
        <TheoryBody card={card} locale={locale} sampleLabel={copy.sample} />
      </div>
    </StudyCardColumn>
  );
}

function TheoryBody({
  card,
  locale,
  sampleLabel,
}: {
  card: TheoryCard;
  locale: Locale;
  sampleLabel: string;
}) {
  return (
    <>
      <RichTextView value={card.bodies[locale]} headingFirst />
      {card.sampleApex ? (
        <figure className="mt-8">
          <figcaption className="text-xs font-medium tracking-wide text-muted uppercase">
            {sampleLabel}
          </figcaption>
          <div className="mt-2">
            <CodeEditor
              key={`${card.id}:${card.sampleApex}`}
              initialValue={card.sampleApex}
              readOnly
              blockClipboard
              label={sampleLabel}
            />
          </div>
        </figure>
      ) : null}
    </>
  );
}
