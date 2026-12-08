"use server";

import { finishSavedCard, reachSavedTopic, resetSavedModule } from "@/lib/progress-db";

function cardIdOk(cardId: string) {
  return cardId.length > 0 && cardId.length <= 200;
}

/** Continue finishes the card in the account. */
export async function saveFinishedCard(cardId: string): Promise<boolean> {
  if (!cardIdOk(cardId)) return false;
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

/** Wipes this student's saved progress for one module. */
export async function saveModuleReset(moduleId: string): Promise<boolean> {
  if (!cardIdOk(moduleId)) return false;
  return resetSavedModule(moduleId);
}
