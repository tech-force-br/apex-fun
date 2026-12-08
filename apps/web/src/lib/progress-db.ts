import { allParsed, embedded, isRecord, text, whole } from "@/lib/db-row";
import { moduleFirstTryScore, moduleScorePercent, type ModuleScore } from "@/lib/module-score";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import {
  emptyProgress,
  type SavedExercise,
  type SavedProgress,
} from "@/lib/progress-types";

export type ModuleSettle = {
  wiped: boolean;
  score: ModuleScore;
};

type Caller = { id: string; admin: boolean };

type TopicCards = {
  id: string;
  sortOrder: number;
  cards: { id: string; sortOrder: number }[];
};

function asBool(value: unknown) {
  return typeof value === "boolean" ? value : null;
}

async function caller(): Promise<Caller | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    const user = data.user;
    if (error || !user) return null;
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .maybeSingle();
    if (profileError || !isRecord(profile)) return null;
    return { id: user.id, admin: profile.is_admin === true };
  } catch {
    return null;
  }
}

function readTopic(value: unknown): TopicCards | null {
  if (!isRecord(value)) return null;
  const id = text(value.id);
  const sortOrder = whole(value.sort_order);
  if (!id || sortOrder == null) return null;
  const cards = allParsed(
    embedded(value.cards).map((card) => {
      if (!isRecord(card)) return null;
      const cardId = text(card.id);
      const cardOrder = whole(card.sort_order);
      if (!cardId || cardOrder == null) return null;
      return { id: cardId, sortOrder: cardOrder };
    }),
  );
  if (!cards) return null;
  cards.sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
  return { id, sortOrder, cards };
}

async function moduleTopics(moduleId: string): Promise<TopicCards[] | null> {
  const service = createServiceClient();
  if (!service) return null;
  const { data, error } = await service
    .from("topics")
    .select("id, sort_order, cards(id, sort_order)")
    .eq("module_id", moduleId);
  if (error || !Array.isArray(data)) return null;
  const topics = allParsed(data.map(readTopic));
  if (!topics) return null;
  topics.sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
  return topics;
}

async function finishedIds(userId: string, cardIds: string[]) {
  const service = createServiceClient();
  if (!service) return null;
  if (cardIds.length === 0) return new Set<string>();
  const { data, error } = await service
    .from("progress")
    .select("card_id, finished")
    .eq("user_id", userId)
    .in("card_id", cardIds);
  if (error || !Array.isArray(data)) return null;
  const finished = new Set<string>();
  for (const row of data) {
    if (!isRecord(row)) return null;
    const cardId = text(row.card_id);
    if (!cardId || row.finished !== true) continue;
    finished.add(cardId);
  }
  return finished;
}

function topicComplete(topic: TopicCards, finished: ReadonlySet<string>) {
  return (
    topic.cards.length > 0 && topic.cards.every((card) => finished.has(card.id))
  );
}

/**
 * A student can finish only the first unfinished card of the current topic.
 * The owner can finish the first unfinished card of any topic.
 * A card that is already finished stays finished.
 */
function finishAllowed(
  topics: TopicCards[],
  topicId: string,
  cardId: string,
  finished: ReadonlySet<string>,
  admin: boolean,
) {
  const topicIndex = topics.findIndex((topic) => topic.id === topicId);
  const topic = topics[topicIndex];
  if (!topic) return false;
  if (finished.has(cardId)) return true;
  const firstOpen = topic.cards.findIndex((card) => !finished.has(card.id));
  if (firstOpen < 0 || topic.cards[firstOpen]?.id !== cardId) return false;
  if (admin) return true;
  return topics.slice(0, topicIndex).every((earlier) => topicComplete(earlier, finished));
}

type CardPlace = {
  moduleId: string;
  topicId: string;
  type: "theory" | "exercise";
};

async function cardPlace(cardId: string): Promise<CardPlace | null> {
  const service = createServiceClient();
  if (!service) return null;
  const { data, error } = await service
    .from("cards")
    .select("card_type, topic_id, topics(module_id)")
    .eq("id", cardId)
    .maybeSingle();
  if (error || !isRecord(data)) return null;
  const type = data.card_type === "theory" || data.card_type === "exercise" ? data.card_type : null;
  const topicId = text(data.topic_id);
  const topic = embedded(data.topics)[0];
  const moduleId = isRecord(topic) ? text(topic.module_id) : null;
  if (!type || !topicId || !moduleId) return null;
  return { moduleId, topicId, type };
}

function readSaved(data: unknown, topics: unknown): SavedProgress | null {
  if (!Array.isArray(data) || !Array.isArray(topics)) return null;
  const finished: string[] = [];
  const exercises: SavedExercise[] = [];
  for (const row of data) {
    if (!isRecord(row)) return null;
    const cardId = text(row.card_id);
    const finishedCard = row.finished === true;
    if (!cardId) return null;
    if (finishedCard) finished.push(cardId);
    if (row.passed == null && row.first_run_clean == null) continue;
    const passed = asBool(row.passed);
    const firstRunClean = asBool(row.first_run_clean);
    const passingCode = typeof row.passing_code === "string" ? row.passing_code : null;
    if (passed == null || firstRunClean == null) return null;
    exercises.push({ cardId, passed, firstRunClean, passingCode });
  }
  const reached: SavedProgress["reached"] = [];
  for (const row of topics) {
    if (!isRecord(row)) return null;
    const topicId = text(row.topic_id);
    const index = whole(row.reached_index);
    if (!topicId || index == null || index < 0) return null;
    reached.push({ topicId, index });
  }
  return { finished, reached, exercises };
}

/** The signed-in student's rows. A signed-out request is an empty snapshot. */
export async function loadSavedProgress(): Promise<
  { ok: true; progress: SavedProgress } | { ok: false }
> {
  try {
    const supabase = await createClient();
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) return { ok: true, progress: emptyProgress };
    const [cards, topics] = await Promise.all([
      supabase
        .from("progress")
        .select("card_id, finished, passed, first_run_clean, passing_code")
        .eq("user_id", userData.user.id),
      supabase
        .from("topic_progress")
        .select("topic_id, reached_index")
        .eq("user_id", userData.user.id),
    ]);
    if (cards.error || topics.error) return { ok: false };
    const progress = readSaved(cards.data, topics.data);
    if (!progress) return { ok: false };
    return { ok: true, progress };
  } catch {
    return { ok: false };
  }
}

/** Insert or update the exercise row for one scored Run. */
export async function saveExerciseRun(
  cardId: string,
  passed: boolean,
  code: string,
): Promise<SavedExercise | null> {
  const who = await caller();
  const service = createServiceClient();
  if (!who || !service) return null;
  const place = await cardPlace(cardId);
  if (!place || place.type !== "exercise") return null;
  const passingCode = passed ? code : null;
  if (passed && (passingCode == null || passingCode.trim().length === 0)) return null;

  const { data: existing, error: readError } = await service
    .from("progress")
    .select("passed, first_run_clean, attempt_count, passing_code, finished")
    .eq("user_id", who.id)
    .eq("card_id", cardId)
    .maybeSingle();
  if (readError) return null;

  if (!existing) {
    const { error } = await service.from("progress").insert({
      user_id: who.id,
      card_id: cardId,
      finished: false,
      passed,
      first_run_clean: passed,
      attempt_count: 1,
      passing_code: passingCode,
    });
    if (error) return null;
    return { cardId, passed, firstRunClean: passed, passingCode };
  }

  if (!isRecord(existing)) return null;
  const alreadyPassed = existing.passed === true;
  const firstRunClean = existing.first_run_clean === true;
  const attempts = whole(existing.attempt_count);
  if (attempts == null) return null;
  const nextPassed = alreadyPassed || passed;
  const nextCode = passed
    ? passingCode
    : typeof existing.passing_code === "string"
      ? existing.passing_code
      : null;
  const { error } = await service
    .from("progress")
    .update({
      passed: nextPassed,
      attempt_count: attempts + 1,
      passing_code: nextCode,
    })
    .eq("user_id", who.id)
    .eq("card_id", cardId);
  if (error) return null;
  return {
    cardId,
    passed: nextPassed,
    firstRunClean,
    passingCode: nextCode,
  };
}

/** Continue finishes a theory card, or a passed exercise. */
export async function finishSavedCard(cardId: string): Promise<boolean> {
  const who = await caller();
  const service = createServiceClient();
  if (!who || !service) return false;
  const place = await cardPlace(cardId);
  if (!place) return false;
  const topics = await moduleTopics(place.moduleId);
  if (!topics) return false;
  const cardIds = topics.flatMap((topic) => topic.cards.map((card) => card.id));
  const finished = await finishedIds(who.id, cardIds);
  if (!finished) return false;
  if (!finishAllowed(topics, place.topicId, cardId, finished, who.admin)) return false;
  if (finished.has(cardId)) return true;

  if (place.type === "theory") {
    const { error } = await service.from("progress").insert({
      user_id: who.id,
      card_id: cardId,
      finished: true,
    });
    if (!error) return true;
    return error.code === "23505";
  }

  const { data, error } = await service
    .from("progress")
    .update({ finished: true })
    .eq("user_id", who.id)
    .eq("card_id", cardId)
    .eq("passed", true)
    .select("card_id");
  return !error && Array.isArray(data) && data.length > 0;
}

/** Raises the furthest card index in a topic. A lower index does not stick. */
export async function reachSavedTopic(
  topicId: string,
  index: number,
): Promise<number | null> {
  const who = await caller();
  const service = createServiceClient();
  if (!who || !service || !Number.isInteger(index) || index < 0) return null;
  const { data: topic, error: topicError } = await service
    .from("topics")
    .select("cards(id, sort_order)")
    .eq("id", topicId)
    .maybeSingle();
  if (topicError || !isRecord(topic)) return null;
  const parsed = readTopic({ id: topicId, sort_order: 0, cards: topic.cards });
  if (!parsed || parsed.cards.length === 0) return null;
  const cardIds = parsed.cards.map((card) => card.id);
  const finished = await finishedIds(who.id, cardIds);
  if (!finished) return null;
  const firstOpen = parsed.cards.findIndex((card) => !finished.has(card.id));
  const cap = who.admin
    ? parsed.cards.length - 1
    : firstOpen < 0
      ? parsed.cards.length - 1
      : firstOpen;
  const next = Math.min(index, cap);
  if (next < 0) return null;

  const { data: existing, error: readError } = await service
    .from("topic_progress")
    .select("reached_index")
    .eq("user_id", who.id)
    .eq("topic_id", topicId)
    .maybeSingle();
  if (readError) return null;
  const current = isRecord(existing) ? whole(existing.reached_index) : null;
  if (current != null && next <= current) return current;
  if (current == null) {
    const { error } = await service.from("topic_progress").insert({
      user_id: who.id,
      topic_id: topicId,
      reached_index: next,
    });
    if (!error) return next;
    if (error.code !== "23505") return null;
  }
  const { error } = await service
    .from("topic_progress")
    .update({ reached_index: next })
    .eq("user_id", who.id)
    .eq("topic_id", topicId);
  if (error) return null;
  return next;
}

function readTopicScore(value: unknown) {
  if (!isRecord(value)) return null;
  const topicId = text(value.topicId);
  const en = text(value.nameEn);
  const pt = text(value.namePtBr);
  const total = whole(value.total);
  const clean = whole(value.clean);
  if (
    !topicId ||
    en == null ||
    pt == null ||
    total == null ||
    total < 1 ||
    clean == null ||
    clean < 0 ||
    clean > total
  ) {
    return null;
  }
  return {
    topicId,
    names: { en, "pt-BR": pt },
    total,
    clean,
    percent: moduleScorePercent(clean, total),
  };
}

function readSettle(value: unknown): ModuleSettle | null {
  if (!isRecord(value) || typeof value.wiped !== "boolean") return null;
  const total = whole(value.total);
  const clean = whole(value.clean);
  if (total == null || total < 0 || clean == null || clean < 0 || clean > total) return null;
  const topics = allParsed(embedded(value.topics).map(readTopicScore));
  if (!topics) return null;
  const score: ModuleScore = { ...moduleFirstTryScore(clean, total), topics };
  if (value.passed !== score.passed) return null;
  return { wiped: value.wiped, score };
}

/**
 * Last card of the last topic.
 * One transaction finishes the card, or deletes the module's rows.
 */
export async function settleSavedModule(cardId: string): Promise<ModuleSettle | null> {
  const who = await caller();
  const service = createServiceClient();
  if (!who || !service) return null;
  const { data, error } = await service.rpc("settle_module_continue", {
    p_user_id: who.id,
    p_card_id: cardId,
    p_admin: who.admin,
  });
  if (error || data == null) return null;
  return readSettle(data);
}
