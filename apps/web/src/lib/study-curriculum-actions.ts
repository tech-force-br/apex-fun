"use server";

import {
  loadTopicBodies,
  type CardBody,
  type TopicBodiesResult,
} from "@/lib/curriculum-db";

function idOk(id: string) {
  return id.length > 0 && id.length <= 200;
}

/**
 * One topic's card bodies, read on the signed-in session. The card page calls
 * this once when the topic is opened; the next card in the same topic reuses
 * the answer from memory. See specs/12-data-model.md.
 */
export async function loadTopicBodiesAction(
  topicId: string,
  cardId: string,
): Promise<{ ok: true; bodies: CardBody[] } | { ok: false }> {
  if (!idOk(topicId) || !idOk(cardId)) return { ok: false };
  const result: TopicBodiesResult = await loadTopicBodies(topicId, cardId);
  return result;
}
