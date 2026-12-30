"use client";

import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ButtonLabel, CheckResult } from "@/components/check-result";
import { RichTextView } from "@/components/rich-text-view";
import { CodeEditor } from "@/components/code-editor";
import { TopicCardPane } from "@/components/study-card-pane";
import { StudyPending, StudyCurriculumError, useStudyGate } from "@/components/study-gate";
import {
  StudyCardBodySkeleton,
  TopicCardPaneSkeleton,
} from "@/components/study-skeleton";
import { useCardAdvance } from "@/components/study-card-advance";
import {
  StudyCardColumn,
  StudyTheoryView,
} from "@/components/study-theory-view";
import { useLocale } from "@/components/locale-provider";
import { useMockAuth } from "@/components/mock-auth-provider";
import { lastCardFinished, type CurriculumModule, type ExerciseCard, type Topic } from "@/lib/curriculum";
import { useTopicBodies } from "@/lib/study-curriculum";
import { validateExercise } from "@/lib/exercise-check-action";
import { syncSessionCookie } from "@/lib/mock-auth";
import { useUnlockAll } from "@/lib/student-view";
import type { ExerciseCheck } from "@/lib/score-run";
import {
  discardStoredEditorDraft,
  editorDraft,
  rememberEditorDraft,
} from "@/lib/study-editor-memory";
import { useExercisePassed, usePassingCode, useProgressActions } from "@/lib/study-progress";
import { richTextIsBlank } from "@/lib/rich-text";
import { studyCopy } from "@/lib/study-copy";

/**
 * Longest we wait for a re-validate run before we give the card back.
 * A run that never settles must not leave Validate spinning and the editor
 * read-only forever (specs/05-cards-and-navigation.md).
 */
const VALIDATE_TIMEOUT_MS = 60_000;

function blockLearnerClipboard(event: { preventDefault(): void }) {
  event.preventDefault();
}

export function StudyCardView({ modules }: { modules: CurriculumModule[] }) {
  const params = useParams<{
    moduleId: string;
    topicId: string;
    cardId: string;
  }>();
  // Loads this topic's bodies once and holds them while the student stays in the
  // topic. A card change in the same topic reuses them; the route drives which
  // card is shown. Called before the gate so the hook order is stable.
  const bodiesStatus = useTopicBodies(params.topicId, params.cardId);
  const gate = useStudyGate(modules, {
    moduleId: params.moduleId,
    topicId: params.topicId,
    cardId: params.cardId,
  });

  if (bodiesStatus === "error") {
    return <StudyCurriculumError />;
  }

  // A card address the gate has not opened yet. A redirect (a missing or locked
  // step) is on its way via useStudyGate's router.replace, so do not paint the
  // full-page spinner for it: a click must not flash one. See StudyPending.
  if (gate.status !== "ready" || gate.depth !== "card") {
    return gate.status === "redirect" ? null : <StudyPending />;
  }

  // The topic is open and the gate resolved the card from structure and
  // progress, so the card frame (back link, progress bar, list pane, lesson
  // area) renders from structure alone while the topic's bodies land. The
  // lesson body fills in when they arrive. This is a card click, not a page
  // load, so the only spinner is the one on the module or topic card that was
  // clicked. See specs/05-cards-and-navigation.md.
  if (bodiesStatus === "loading") {
    return (
      <StudyCardFrame
        selected={gate.selected}
        topic={gate.topic}
        cardId={gate.card.id}
        cardIndex={gate.cardIndex}
        finished={gate.finished}
      />
    );
  }

  const lesson =
    gate.card.type === "exercise" ? (
      <StudyExerciseView
        key={gate.card.id}
        selected={gate.selected}
        topic={gate.topic}
        topicIndex={gate.topicIndex}
        card={gate.card}
        cardIndex={gate.cardIndex}
        finished={gate.finished}
      />
    ) : (
      <StudyTheoryView
        key={gate.card.id}
        selected={gate.selected}
        topic={gate.topic}
        topicIndex={gate.topicIndex}
        card={gate.card}
        cardIndex={gate.cardIndex}
        finished={gate.finished}
      />
    );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-8 md:h-[calc(100dvh-var(--study-header-height))] md:min-h-0 md:flex-row md:overflow-hidden">
      <TopicCardPane
        moduleId={gate.selected.id}
        topic={gate.topic}
        finished={gate.finished}
        unlockAll={gate.unlockAll}
        activeCardId={gate.card.id}
      />
      {lesson}
    </div>
  );
}

/**
 * The card page before its topic's bodies land. It renders the same frame as a
 * loaded card from structure alone: the back link, the topic progress bar, the
 * card list pane, and the lesson area. While the bodies load, the card panel and
 * the selected card body hold pulsing placeholder blocks, so the content
 * containers show a LinkedIn-style pulse instead of empty space. No full-page
 * spinner, so a card click only shows the small spinner on the row that was
 * clicked. See specs/05-cards-and-navigation.md.
 */
function StudyCardFrame({
  selected,
  topic,
  cardId,
  cardIndex,
  finished,
}: {
  selected: CurriculumModule;
  topic: Topic;
  cardId: string;
  cardIndex: number;
  finished: ReadonlySet<string>;
}) {
  const { locale } = useLocale();
  const copy = studyCopy[locale];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-8 md:h-[calc(100dvh-var(--study-header-height))] md:min-h-0 md:flex-row md:overflow-hidden">
      <TopicCardPaneSkeleton />
      <StudyCardColumn
        backHref={`/study/${selected.id}`}
        backLabel={selected.names[locale]}
        topicId={topic.id}
        cardId={cardId}
        cardIndex={cardIndex}
        cardCount={topic.cards.length}
        progressLabel={copy.topicProgress}
        lastFinished={lastCardFinished(topic, finished)}
        advance={undefined}
      >
        <StudyCardBodySkeleton />
      </StudyCardColumn>
    </div>
  );
}

function StudyExerciseView({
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
  card: ExerciseCard;
  cardIndex: number;
  finished: ReadonlySet<string>;
}) {
  const { locale } = useLocale();
  const { session } = useMockAuth();
  const unlockAll = useUnlockAll();
  const copy = studyCopy[locale];
  const passingCode = usePassingCode(card.id);
  const passingCodeRef = useRef(passingCode);
  useEffect(() => {
    passingCodeRef.current = passingCode;
  }, [passingCode]);
  const alreadyPassed = useExercisePassed(card.id);
  const { noteExercise } = useProgressActions();
  const [code, setCode] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const runningRef = useRef(false);
  const [result, setResult] = useState<ExerciseCheck | null>(null);
  const [earnedAdvance, setEarnedAdvance] = useState(alreadyPassed);
  const prompt = card.prompts[locale];
  const blockPrompt = unlockAll ? undefined : blockLearnerClipboard;
  const { lastFinished, advance, finish } = useCardAdvance({
    selected,
    topic,
    topicIndex,
    cardId: card.id,
    cardIndex,
    finished,
    copy,
  });
  // While a re-validate is running, keep Continue off the card until the run
  // returns. It comes back on a pass and on a fail, so a failed retry does not
  // take it away (specs/05-cards-and-navigation.md). This is the re-validate
  // path only; the card slide in useCardAdvance still hides Continue for its
  // whole transition. The validate timeout below bounds how long it can stay
  // hidden, so a run that never returns cannot hide it forever.
  const visibleAdvance = earnedAdvance && !running ? advance : undefined;
  const editorCode = code ?? "";
  const showValidate = editorCode.trim().length > 0;

  useEffect(() => {
    const draft = editorDraft(card.id);
    setCode(draft.length > 0 ? draft : (passingCodeRef.current ?? ""));
  }, [card.id]);

  function onCodeChange(next: string) {
    rememberEditorDraft(card.id, next);
    setCode(next);
  }

  async function onValidate() {
    if (runningRef.current || code === null) return;
    runningRef.current = true;
    syncSessionCookie(session);
    setRunning(true);
    try {
      // Bound the wait: if the runner or the network never answers, give the
      // editor and Validate back instead of wedging the card.
      const timedOut = Symbol("validate-timeout");
      let timer: ReturnType<typeof setTimeout> | undefined;
      const next = await Promise.race([
        validateExercise(card.id, code, locale),
        new Promise<typeof timedOut>((resolve) => {
          timer = setTimeout(() => resolve(timedOut), VALIDATE_TIMEOUT_MS);
        }),
      ]);
      if (timer !== undefined) clearTimeout(timer);
      if (next === timedOut) return;
      if (next.saved) noteExercise(next.saved);
      if (next.passed && !next.unavailable) {
        discardStoredEditorDraft(card.id);
        setEarnedAdvance(true);
      }
      setResult(next);
    } finally {
      runningRef.current = false;
      setRunning(false);
    }
  }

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
      advance={visibleAdvance}
      finish={finish}
    >
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink">
        {copy.exercise}
      </h1>
      {richTextIsBlank(prompt) ? null : (
        <div
          onCopy={blockPrompt}
          onCut={blockPrompt}
          onPaste={blockPrompt}
          onDragStart={blockPrompt}
        >
          <RichTextView value={prompt} />
        </div>
      )}
      <div
        className={`mt-6 ${running ? "pointer-events-none opacity-60" : ""}`}
        aria-busy={running}
      >
        {code === null ? (
          <div className="min-h-[12rem]" />
        ) : (
          <CodeEditor
            key={card.id}
            initialValue={code}
            blockClipboard={!unlockAll}
            readOnly={running}
            label={copy.editor}
            minHeight="12rem"
            onChange={onCodeChange}
          />
        )}
      </div>
      {showValidate ? (
        <button
          type="button"
          onClick={() => void onValidate()}
          disabled={running}
          aria-busy={running}
          aria-label={running ? copy.validating : undefined}
          className={`mt-4 inline-flex cursor-pointer items-center justify-center rounded-md bg-accent px-4 py-2.5 text-sm font-bold text-white hover:bg-[#014486] disabled:opacity-100 ${
            running ? "pointer-events-none" : ""
          }`}
        >
          <ButtonLabel pending={running}>{copy.validate}</ButtonLabel>
        </button>
      ) : null}
      {result && !running ? (
        <div
          className={`mt-4 rounded-lg border p-4 ${
            result.passed && !result.unavailable
              ? "border-done bg-done-soft"
              : "border-line bg-white"
          }`}
        >
          <CheckResult
            passed={result.passed}
            unavailable={result.unavailable}
            message={result.passed ? copy.passed : result.message}
            log={result.log}
            logLabel={copy.log}
          />
        </div>
      ) : null}
    </StudyCardColumn>
  );
}
