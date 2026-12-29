"use client";

import { createContext, useContext, type ReactNode, useCallback, useMemo, useRef, useState } from "react";
import type { ModuleScore } from "@/lib/module-score";
import {
  resetProgress,
  saveFinishedCard,
  saveModuleSettle,
  saveReachedTopic,
  settleTestModule,
} from "@/lib/progress-actions";
import {
  emptyProgress,
  type SavedExercise,
  type SavedProgress,
} from "@/lib/progress-types";
import type { WriteOutcome } from "@/lib/progress-db";
import {
  clearAllEditorDrafts,
  clearModuleEditorDrafts,
  forgetEditedDrafts,
} from "@/lib/study-editor-memory";

/**
 * The open page's copy of the account rows.
 * Writes go to the database first. This updates only after a write succeeds.
 * A reload replaces it from the account. The exercise draft stays in local storage.
 */

/** Keep in step with the `settle_test_module` SQL placeholder. */
const TEST_SETTLE_PASSING_CODE = "// seeded by the topics-page helper";

type ProgressState = {
  finished: ReadonlySet<string>;
  reached: ReadonlyMap<string, number>;
  firstClean: ReadonlyMap<string, boolean>;
  passingCode: ReadonlyMap<string, string>;
  passed: ReadonlySet<string>;
  moduleAttempts: ReadonlyMap<string, number>;
  pinnedCardId: string | null;
};

type ProgressActions = {
  finish: (cardId: string) => Promise<WriteOutcome>;
  reach: (topicId: string, index: number) => Promise<void>;
  settleModule: (
    module: { id: string; topics: { id: string; cards: { id: string; type: string }[] }[] },
    cardId: string,
  ) => Promise<SettleResult>;
  noteExercise: (saved: SavedExercise) => void;
  clearPin: (cardId: string) => void;
  /** Owner only. Clears account progress for the signed-in user. */
  reset: (moduleId?: string) => Promise<ResetResult>;
  /**
   * Owner only. Fills the signed-in owner's account for one module so the
   * Continue on the module's last card passes or fails the 90% line.
   */
  settleTest: (
    module: { id: string; topics: { id: string; cards: { id: string; type: string }[] }[] },
    pass: boolean,
  ) => Promise<SettleTestResult>;
};

/** The settle write's answer. `error` is a failed write the learner can retry. */
export type SettleResult =
  | { outcome: "ok"; score: ModuleScore }
  | { outcome: "denied" }
  | { outcome: "error" };

/** The reset write's answer. `error` is a failed write the owner can retry. */
export type ResetResult =
  | { outcome: "ok"; removed: number }
  | { outcome: "denied" }
  | { outcome: "error" };

/** The topics-page settle test's answer. `error` is a failed write the owner can retry. */
export type SettleTestResult =
  | { outcome: "ok"; written: number }
  | { outcome: "denied" }
  | { outcome: "error" };

const StateContext = createContext<ProgressState | null>(null);
const ActionsContext = createContext<ProgressActions | null>(null);

function stateFromSaved(saved: SavedProgress): ProgressState {
  const passingCode = new Map<string, string>();
  const passed = new Set<string>();
  const firstClean = new Map<string, boolean>();
  for (const exercise of saved.exercises) {
    firstClean.set(exercise.cardId, exercise.firstRunClean);
    if (exercise.passed) passed.add(exercise.cardId);
    if (exercise.passingCode) passingCode.set(exercise.cardId, exercise.passingCode);
  }
  return {
    finished: new Set(saved.finished),
    reached: new Map(saved.reached.map((item) => [item.topicId, item.index])),
    firstClean,
    passingCode,
    passed,
    moduleAttempts: new Map(saved.moduleAttempts.map((item) => [item.moduleId, item.attempt])),
    pinnedCardId: null,
  };
}

export function StudyProgressProvider({
  initial,
  modules,
  children,
}: {
  initial: SavedProgress;
  modules: { id: string; topics: { id: string; cards: { id: string; type: string }[] }[] }[];
  children: ReactNode;
}) {
  const [state, setState] = useState(() => stateFromSaved(initial));
  // Module structure for the last loaded catalog, so a module reset can drop
  // only that module's rows. Initialized once; the catalog is content, which
  // the open page keeps.
  const moduleTopics = useRef(
    new Map(
      modules.map((module) => [
        module.id,
        module.topics.map((topic) => ({
          id: topic.id,
          cards: topic.cards.map((card) => ({ id: card.id, type: card.type })),
        })),
      ]),
    ),
  );

  const finish = useCallback(async (cardId: string) => {
    const outcome = await saveFinishedCard(cardId);
    if (outcome !== "ok") return outcome;
    setState((current) => {
      if (current.finished.has(cardId)) return current;
      const finished = new Set(current.finished);
      finished.add(cardId);
      return { ...current, finished };
    });
    return outcome;
  }, []);

  const reach = useCallback(async (topicId: string, index: number) => {
    const stored = await saveReachedTopic(topicId, index);
    if (stored == null) return;
    setState((current) => {
      const prev = current.reached.get(topicId) ?? 0;
      if (stored <= prev) return current;
      const reached = new Map(current.reached);
      reached.set(topicId, stored);
      return { ...current, reached };
    });
  }, []);

  const settleModule = useCallback(
    async (
      module: { id: string; topics: { id: string; cards: { id: string; type: string }[] }[] },
      cardId: string,
    ): Promise<SettleResult> => {
      const result = await saveModuleSettle(cardId);
      if (result.outcome !== "ok") return result;
      const score = result.settle.score;
      const attempt = result.settle.attempt;
      const moduleId = module.id;
      if (result.settle.wiped) {
        const cardIds = module.topics.flatMap((topic) => topic.cards.map((card) => card.id));
        clearModuleEditorDrafts(cardIds);
        // A miss keeps the module's theory cards finished and wipes only the
        // module's exercise work, the same set the SQL deletes: drop the
        // exercise rows and leave every theory row finished.
        const dropped = new Set(
          module.topics.flatMap((topic) =>
            topic.cards.filter((card) => card.type === "exercise").map((card) => card.id),
          ),
        );
        // The topic bars follow the kept theory. The transaction reports the
        // reached indexes it wrote, so the open page shows those rows instead of
        // recomputing the boundary rule.
        const raised = result.settle.reached;
        setState((current) => {
          const reached = new Map(current.reached);
          for (const { topicId, index } of raised) {
            const prev = reached.get(topicId) ?? 0;
            if (index > prev) reached.set(topicId, index);
          }
          return {
            finished: new Set([...current.finished].filter((id) => !dropped.has(id))),
            reached,
            firstClean: new Map([...current.firstClean].filter(([id]) => !dropped.has(id))),
            passingCode: new Map(
              [...current.passingCode].filter(([id]) => !dropped.has(id)),
            ),
            passed: new Set([...current.passed].filter((id) => !dropped.has(id))),
            moduleAttempts: new Map(current.moduleAttempts).set(moduleId, attempt),
            pinnedCardId: cardId,
          };
        });
      } else {
        setState((current) => {
          const moduleAttempts = new Map(current.moduleAttempts).set(moduleId, attempt);
          if (current.finished.has(cardId)) return { ...current, moduleAttempts };
          const finished = new Set(current.finished);
          finished.add(cardId);
          return { ...current, finished, moduleAttempts };
        });
      }
      return { outcome: "ok", score };
    },
    [],
  );

  const noteExercise = useCallback((saved: SavedExercise) => {
    setState((current) => {
      const firstClean = new Map(current.firstClean);
      firstClean.set(saved.cardId, saved.firstRunClean);
      const passed = new Set(current.passed);
      if (saved.passed) passed.add(saved.cardId);
      const passingCode = new Map(current.passingCode);
      if (saved.passingCode) passingCode.set(saved.cardId, saved.passingCode);
      return { ...current, firstClean, passed, passingCode };
    });
  }, []);

  const clearPin = useCallback((cardId: string) => {
    setState((current) =>
      current.pinnedCardId === cardId ? { ...current, pinnedCardId: null } : current,
    );
  }, []);

  const reset = useCallback(async (moduleId?: string): Promise<ResetResult> => {
    const result = await resetProgress(moduleId);
    if (result.outcome !== "ok") return result;
    // The device's drafts are cleared for the cards in scope only, outside the
    // state updater so a StrictMode double-invoke cannot run it twice. A module
    // reset touches that module's cards; the map's reset touches the whole
    // catalog, including a card with a draft but no account row yet. Prefer-
    // local drafts are deleted (the edit is gone); stored-only drafts are pulled
    // off local storage and deleted (the saved passing code comes back).
    const catalogCards = [...moduleTopics.current.values()].flatMap((topics) =>
      topics.flatMap((topic) => topic.cards.map((card) => card.id)),
    );
    if (moduleId === undefined) {
      clearAllEditorDrafts(catalogCards);
    } else {
      const scopeCards =
        moduleTopics.current
          .get(moduleId)
          ?.flatMap((topic) => topic.cards.map((card) => card.id)) ?? [];
      clearModuleEditorDrafts(scopeCards);
      forgetEditedDrafts(scopeCards);
    }
    setState((current) => {
      if (moduleId === undefined) return stateFromSaved(emptyProgress);
      const topics = moduleTopics.current.get(moduleId) ?? [];
      const topicIds = new Set(topics.map((topic) => topic.id));
      const dropped = new Set(
        topics.flatMap((topic) => topic.cards.map((card) => card.id)),
      );
      return {
        finished: new Set([...current.finished].filter((id) => !dropped.has(id))),
        reached: new Map([...current.reached].filter(([id]) => !topicIds.has(id))),
        firstClean: new Map([...current.firstClean].filter(([id]) => !dropped.has(id))),
        passingCode: new Map(
          [...current.passingCode].filter(([id]) => !dropped.has(id)),
        ),
        passed: new Set([...current.passed].filter((id) => !dropped.has(id))),
        moduleAttempts: new Map(
          [...current.moduleAttempts].filter(([id]) => id !== moduleId),
        ),
        pinnedCardId: current.pinnedCardId,
      };
    });
    return result;
  }, [moduleTopics]);

  const settleTest = useCallback(
    async (
      module: { id: string; topics: { id: string; cards: { id: string; type: string }[] }[] },
      pass: boolean,
    ): Promise<SettleTestResult> => {
      const result = await settleTestModule(module.id, pass);
      if (result.outcome !== "ok") return result;
      // Mirror the rows the helper wrote: every card before the module's last
      // card is finished, and every exercise card is passed. Only firstRunClean
      // follows the pass flag. The last card stays unfinished; when it is an
      // exercise it is still passed, so its Continue shows and the settle takes
      // it (the pass/miss is decided by first_run_clean, not by passed).
      const lastTopic = module.topics[module.topics.length - 1];
      const lastCard = lastTopic?.cards[lastTopic.cards.length - 1];
      const lastCardId = lastCard?.id ?? null;
      const cards = module.topics.flatMap((topic) => topic.cards);
      setState((current) => {
        const finished = new Set(current.finished);
        const firstClean = new Map(current.firstClean);
        const passingCode = new Map(current.passingCode);
        const passed = new Set(current.passed);
        for (const card of cards) {
          if (card.type !== "exercise") {
            // The helper writes a finished row only for theory cards before the
            // last card. A theory last card gets no row (the SQL deletes the
            // module's rows first), so clear any stale finished entry to match.
            if (card.id === lastCardId) finished.delete(card.id);
            else finished.add(card.id);
            continue;
          }
          firstClean.set(card.id, pass);
          passingCode.set(card.id, TEST_SETTLE_PASSING_CODE);
          passed.add(card.id);
          if (card.id !== lastCardId) finished.add(card.id);
          else finished.delete(card.id);
        }
        const reached = new Map(current.reached);
        for (const topic of module.topics) {
          const lastIndex = Math.max(topic.cards.length - 1, 0);
          const prev = reached.get(topic.id) ?? 0;
          if (lastIndex > prev) reached.set(topic.id, lastIndex);
        }
        return { ...current, finished, firstClean, passingCode, passed, reached };
      });
      return result;
    },
    [],
  );

  const actions = useMemo<ProgressActions>(
    () => ({ finish, reach, settleModule, noteExercise, clearPin, reset, settleTest }),
    [finish, reach, settleModule, noteExercise, clearPin, reset, settleTest],
  );

  return (
    <ActionsContext.Provider value={actions}>
      <StateContext.Provider value={state}>{children}</StateContext.Provider>
    </ActionsContext.Provider>
  );
}

function useProgressState() {
  const state = useContext(StateContext);
  if (!state) throw new Error("Study progress is unavailable.");
  return state;
}

export function useProgressActions() {
  const actions = useContext(ActionsContext);
  if (!actions) throw new Error("Study progress is unavailable.");
  return actions;
}

export function useFinishedCards() {
  return useProgressState().finished;
}

export function useReachedIndex(topicId: string) {
  return useProgressState().reached.get(topicId) ?? 0;
}

export function useFirstAttempts() {
  return useProgressState().firstClean;
}

export function usePinnedCardId() {
  return useProgressState().pinnedCardId;
}

export function usePassingCode(cardId: string) {
  return useProgressState().passingCode.get(cardId) ?? null;
}

export function useExercisePassed(cardId: string) {
  return useProgressState().passed.has(cardId);
}

/** Which attempt of the module the student is on. A module with no entry is attempt 1. */
export function useModuleAttempt(moduleId: string) {
  return useProgressState().moduleAttempts.get(moduleId) ?? 1;
}
