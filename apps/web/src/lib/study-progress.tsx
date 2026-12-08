"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  saveFinishedCard,
  saveModuleReset,
  saveReachedTopic,
} from "@/lib/progress-actions";
import type { SavedExercise, SavedProgress } from "@/lib/progress-types";
import { clearModuleEditorDrafts } from "@/lib/study-editor-memory";

/**
 * The open page's copy of the account rows.
 * Writes go to the database first. This updates only after a write succeeds.
 * A reload replaces it from the account. The exercise draft stays in local storage.
 */

type ProgressState = {
  finished: ReadonlySet<string>;
  reached: ReadonlyMap<string, number>;
  firstClean: ReadonlyMap<string, boolean>;
  passingCode: ReadonlyMap<string, string>;
  passed: ReadonlySet<string>;
  pinnedCardId: string | null;
};

type ProgressActions = {
  finish: (cardId: string) => Promise<boolean>;
  reach: (topicId: string, index: number) => Promise<void>;
  reset: (
    module: { id: string; topics: { id: string; cards: { id: string }[] }[] },
    pinCardId: string | null,
  ) => Promise<boolean>;
  noteExercise: (saved: SavedExercise) => void;
  clearPin: (cardId: string) => void;
};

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
    pinnedCardId: null,
  };
}

export function StudyProgressProvider({
  initial,
  children,
}: {
  initial: SavedProgress;
  children: ReactNode;
}) {
  const [state, setState] = useState(() => stateFromSaved(initial));

  const finish = useCallback(async (cardId: string) => {
    const ok = await saveFinishedCard(cardId);
    if (!ok) return false;
    setState((current) => {
      if (current.finished.has(cardId)) return current;
      const finished = new Set(current.finished);
      finished.add(cardId);
      return { ...current, finished };
    });
    return true;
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

  const reset = useCallback(
    async (
      module: { id: string; topics: { id: string; cards: { id: string }[] }[] },
      pinCardId: string | null,
    ) => {
      const ok = await saveModuleReset(module.id);
      if (!ok) return false;
      const cardIds = module.topics.flatMap((topic) => topic.cards.map((card) => card.id));
      clearModuleEditorDrafts(cardIds);
      const topicIds = new Set(module.topics.map((topic) => topic.id));
      const dropped = new Set(cardIds);
      setState((current) => ({
        finished: new Set([...current.finished].filter((id) => !dropped.has(id))),
        reached: new Map([...current.reached].filter(([id]) => !topicIds.has(id))),
        firstClean: new Map([...current.firstClean].filter(([id]) => !dropped.has(id))),
        passingCode: new Map(
          [...current.passingCode].filter(([id]) => !dropped.has(id)),
        ),
        passed: new Set([...current.passed].filter((id) => !dropped.has(id))),
        pinnedCardId: pinCardId,
      }));
      return true;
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

  const actions = useMemo<ProgressActions>(
    () => ({ finish, reach, reset, noteExercise, clearPin }),
    [finish, reach, reset, noteExercise, clearPin],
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
