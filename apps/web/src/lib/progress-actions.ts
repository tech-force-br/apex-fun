"use server";

import {
  finishSavedCard,
  reachSavedTopic,
  resetSavedProgress,
  settleSavedModule,
  settleTestModuleProgress,
  type ResetOutcome,
  type SettleOutcome,
  type SettleTestOutcome,
  type WriteOutcome,
} from "@/lib/progress-db";

function cardIdOk(cardId: string) {
  return cardId.length > 0 && cardId.length <= 200;
}

/** Continue finishes the card in the account. */
export async function saveFinishedCard(cardId: string): Promise<WriteOutcome> {
  if (!cardIdOk(cardId)) return "denied";
  return finishSavedCard(cardId);
}

/** Stores a higher furthest-card index for one topic. */
export async function saveReachedTopic(
  topicId: string,
  index: number,
): Promise<number | null> {
  if (!cardIdOk(topicId) || typeof index !== "number") return null;
  return reachSavedTopic(topicId, index);
}

/** Last card of the last topic. Finishes the card, or wipes the module's exercise work. */
export async function saveModuleSettle(cardId: string): Promise<SettleOutcome> {
  if (!cardIdOk(cardId)) return { outcome: "denied" };
  return settleSavedModule(cardId);
}

/** Owner only. Clears account progress for the signed-in user. */
export async function resetProgress(
  moduleId?: string,
): Promise<ResetOutcome> {
  if (moduleId !== undefined && !cardIdOk(moduleId)) return { outcome: "denied" };
  return resetSavedProgress(moduleId);
}

/**
 * Owner only. Fills the signed-in owner's account for one module so the
 * Continue on that module's last card passes or fails the 90% line.
 */
export async function settleTestModule(
  moduleId: string,
  pass: boolean,
): Promise<SettleTestOutcome> {
  if (!cardIdOk(moduleId) || typeof pass !== "boolean") return { outcome: "denied" };
  return settleTestModuleProgress(moduleId, pass);
}
