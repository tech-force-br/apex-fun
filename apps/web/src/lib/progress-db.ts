import { allParsed, embedded, isRecord, text, whole } from "@/lib/db-row";
import { logError } from "@/lib/logger";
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
  /** The module attempt the student is on after this write. 1 when there is no row. */
  attempt: number;
  /** The reached indexes a miss left, so the client shows the bars the write made. `[]` on a pass. */
  reached: { topicId: string; index: number }[];
};

type Caller = { id: string; admin: boolean; label: string };

type TopicCards = {
  id: string;
  sortOrder: number;
  cards: { id: string; sortOrder: number }[];
};

function asBool(value: unknown) {
  return typeof value === "boolean" ? value : null;
}

/** Name or email from the session already in hand, so a log row needs no extra query. */
function callerLabel(user: { user_metadata?: unknown; email?: string | null }): string {
  const name = (user.user_metadata as { name?: unknown } | undefined)?.name;
  if (typeof name === "string" && name.trim().length > 0) return name.trim();
  if (typeof user.email === "string" && user.email.trim().length > 0) return user.email.trim();
  return "anon";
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
    return { id: user.id, admin: profile.is_admin === true, label: callerLabel(user) };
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

function readSaved(data: unknown, topics: unknown, modules: unknown): SavedProgress | null {
  if (!Array.isArray(data) || !Array.isArray(topics) || !Array.isArray(modules)) return null;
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
  const moduleAttempts: SavedProgress["moduleAttempts"] = [];
  for (const row of modules) {
    if (!isRecord(row)) return null;
    const moduleId = text(row.module_id);
    const attempt = whole(row.attempt);
    if (!moduleId || attempt == null || attempt < 1) return null;
    moduleAttempts.push({ moduleId, attempt });
  }
  return { finished, reached, exercises, moduleAttempts };
}

/** The signed-in student's rows. A signed-out request is an empty snapshot. */
export async function loadSavedProgress(): Promise<
  { ok: true; progress: SavedProgress } | { ok: false }
> {
  try {
    const supabase = await createClient();
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) return { ok: true, progress: emptyProgress };
    const [cards, topics, modules] = await Promise.all([
      supabase
        .from("progress")
        .select("card_id, finished, passed, first_run_clean, passing_code")
        .eq("user_id", userData.user.id),
      supabase
        .from("topic_progress")
        .select("topic_id, reached_index")
        .eq("user_id", userData.user.id),
      supabase
        .from("module_progress")
        .select("module_id, attempt")
        .eq("user_id", userData.user.id),
    ]);
    if (cards.error || topics.error || modules.error) {
      const failed = [cards.error, topics.error, modules.error].filter(
        (error): error is NonNullable<typeof error> => error != null,
      );
      await logError({
        source: "loadSavedProgress",
        message: failed.map((error) => error.message).join("; ") || "progress load failed",
        error: failed[0],
      });
      return { ok: false };
    }
    const progress = readSaved(cards.data, topics.data, modules.data);
    if (!progress) {
      await logError({
        source: "loadSavedProgress",
        message: "progress rows did not parse",
        user: { id: userData.user.id, label: callerLabel(userData.user) },
      });
      return { ok: false };
    }
    return { ok: true, progress };
  } catch (error) {
    await logError({ source: "loadSavedProgress", message: "load failed", error });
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
  if (!who) return null;
  if (!service) {
    await logError({
      source: "saveExerciseRun",
      message: "service client unavailable",
      context: { cardId },
      user: { id: who.id, label: who.label },
    });
    return null;
  }
  const place = await cardPlace(cardId);
  if (!place || place.type !== "exercise") {
    await logError({
      source: "saveExerciseRun",
      message: "card is missing or not an exercise",
      context: { cardId },
      user: { id: who.id, label: who.label },
    });
    return null;
  }
  const passingCode = passed ? code : null;
  if (passed && (passingCode == null || passingCode.trim().length === 0)) return null;

  const { data: existing, error: readError } = await service
    .from("progress")
    .select("passed, first_run_clean, attempt_count, passing_code, finished")
    .eq("user_id", who.id)
    .eq("card_id", cardId)
    .maybeSingle();
  if (readError) {
    await logError({
      source: "saveExerciseRun",
      message: readError.message || "progress read failed",
      error: readError,
      context: { cardId },
      user: { id: who.id, label: who.label },
    });
    return null;
  }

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
    if (error) {
      await logError({
        source: "saveExerciseRun",
        message: error.message || "progress insert failed",
        error,
        context: { cardId },
        user: { id: who.id, label: who.label },
      });
      return null;
    }
    return { cardId, passed, firstRunClean: passed, passingCode };
  }

  if (!isRecord(existing)) {
    await logError({
      source: "saveExerciseRun",
      message: "progress row did not parse",
      context: { cardId },
      user: { id: who.id, label: who.label },
    });
    return null;
  }
  const alreadyPassed = existing.passed === true;
  const firstRunClean = existing.first_run_clean === true;
  const attempts = whole(existing.attempt_count);
  if (attempts == null) {
    await logError({
      source: "saveExerciseRun",
      message: "progress attempt_count did not parse",
      context: { cardId },
      user: { id: who.id, label: who.label },
    });
    return null;
  }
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
  if (error) {
    await logError({
      source: "saveExerciseRun",
      message: error.message || "progress update failed",
      error,
      context: { cardId },
      user: { id: who.id, label: who.label },
    });
    return null;
  }
  return {
    cardId,
    passed: nextPassed,
    firstRunClean,
    passingCode: nextCode,
  };
}

/**
 * What a finish or settle write did.
 * `denied` is an expected lock answer. `error` is a failed write the learner can
 * retry (a signed-out session, a missing service client, or a database error).
 */
export type WriteOutcome = "ok" | "denied" | "error";

/**
 * Continue finishes a theory card, or a passed exercise.
 * One database call checks the locks and writes the row.
 */
export async function finishSavedCard(cardId: string): Promise<WriteOutcome> {
  const who = await caller();
  const service = createServiceClient();
  if (!who) return "error";
  if (!service) {
    await logError({
      source: "finishSavedCard",
      message: "service client unavailable",
      context: { cardId },
      user: { id: who.id, label: who.label },
    });
    return "error";
  }
  const { data, error } = await service.rpc("finish_card", {
    p_user_id: who.id,
    p_card_id: cardId,
    p_admin: who.admin,
  });
  if (error) {
    await logError({
      source: "finishSavedCard",
      message: error.message || "finish_card failed",
      error,
      context: { cardId },
      user: { id: who.id, label: who.label },
    });
    return "error";
  }
  return data === true ? "ok" : "denied";
}

/** Raises the furthest card index in a topic. A lower index does not stick. */
export async function reachSavedTopic(
  topicId: string,
  index: number,
): Promise<number | null> {
  const who = await caller();
  const service = createServiceClient();
  if (!who || !Number.isInteger(index) || index < 0) return null;
  if (!service) {
    await logError({
      source: "reachSavedTopic",
      message: "service client unavailable",
      context: { topicId, index },
      user: { id: who.id, label: who.label },
    });
    return null;
  }
  const { data: topic, error: topicError } = await service
    .from("topics")
    .select("cards(id, sort_order)")
    .eq("id", topicId)
    .maybeSingle();
  if (topicError || !isRecord(topic)) {
    await logError({
      source: "reachSavedTopic",
      message: topicError?.message ?? "topic missing or did not parse",
      error: topicError,
      context: { topicId },
      user: { id: who.id, label: who.label },
    });
    return null;
  }
  const parsed = readTopic({ id: topicId, sort_order: 0, cards: topic.cards });
  if (!parsed || parsed.cards.length === 0) {
    await logError({
      source: "reachSavedTopic",
      message: "topic cards did not parse",
      context: { topicId },
      user: { id: who.id, label: who.label },
    });
    return null;
  }
  const cardIds = parsed.cards.map((card) => card.id);
  const finished = await finishedIds(who.id, cardIds);
  if (!finished) {
    await logError({
      source: "reachSavedTopic",
      message: "finished-card read failed",
      context: { topicId },
      user: { id: who.id, label: who.label },
    });
    return null;
  }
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
  if (readError) {
    await logError({
      source: "reachSavedTopic",
      message: readError.message || "topic_progress read failed",
      error: readError,
      context: { topicId },
      user: { id: who.id, label: who.label },
    });
    return null;
  }
  const current = isRecord(existing) ? whole(existing.reached_index) : null;
  if (current != null && next <= current) return current;
  if (current == null) {
    const { error } = await service.from("topic_progress").insert({
      user_id: who.id,
      topic_id: topicId,
      reached_index: next,
    });
    if (!error) return next;
    // 23505 is a concurrent insert. The update below raises the index.
    if (error.code !== "23505") {
      await logError({
        source: "reachSavedTopic",
        message: error.message || "topic_progress insert failed",
        error,
        context: { topicId },
        user: { id: who.id, label: who.label },
      });
      return null;
    }
  }
  const { error } = await service
    .from("topic_progress")
    .update({ reached_index: next })
    .eq("user_id", who.id)
    .eq("topic_id", topicId);
  if (error) {
    await logError({
      source: "reachSavedTopic",
      message: error.message || "topic_progress update failed",
      error,
      context: { topicId },
      user: { id: who.id, label: who.label },
    });
    return null;
  }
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

function readReached(value: unknown): { topicId: string; index: number }[] | null {
  return allParsed(
    embedded(value).map((row) => {
      if (!isRecord(row)) return null;
      const topicId = text(row.topicId);
      const index = whole(row.index);
      if (!topicId || index == null || index < 0) return null;
      return { topicId, index };
    }),
  );
}

function readSettle(value: unknown): ModuleSettle | null {
  if (!isRecord(value) || typeof value.wiped !== "boolean") return null;
  const total = whole(value.total);
  const clean = whole(value.clean);
  const attempt = whole(value.attempt);
  if (total == null || total < 0 || clean == null || clean < 0 || clean > total) return null;
  if (attempt == null || attempt < 1) return null;
  const topics = allParsed(embedded(value.topics).map(readTopicScore));
  if (!topics) return null;
  const reached = readReached(value.reached);
  if (!reached) return null;
  const score: ModuleScore = { ...moduleFirstTryScore(clean, total), topics };
  if (value.passed !== score.passed) return null;
  return { wiped: value.wiped, score, attempt, reached };
}

/**
 * Last card of the last topic.
 * One transaction finishes the card, or deletes the module's rows.
 */
export type SettleOutcome =
  | { outcome: "ok"; settle: ModuleSettle }
  | { outcome: "denied" }
  | { outcome: "error" };

export async function settleSavedModule(cardId: string): Promise<SettleOutcome> {
  const who = await caller();
  const service = createServiceClient();
  if (!who) return { outcome: "error" };
  if (!service) {
    await logError({
      source: "settleSavedModule",
      message: "service client unavailable",
      context: { cardId },
      user: { id: who.id, label: who.label },
    });
    return { outcome: "error" };
  }
  const { data, error } = await service.rpc("settle_module_continue", {
    p_user_id: who.id,
    p_card_id: cardId,
    p_admin: who.admin,
  });
  if (error) {
    await logError({
      source: "settleSavedModule",
      message: error.message || "settle_module_continue failed",
      error,
      context: { cardId },
      user: { id: who.id, label: who.label },
    });
    return { outcome: "error" };
  }
  if (data == null) return { outcome: "denied" };
  const settle = readSettle(data);
  if (!settle) {
    await logError({
      source: "settleSavedModule",
      message: "settle result did not parse",
      context: { cardId },
      user: { id: who.id, label: who.label },
    });
    return { outcome: "error" };
  }
  return { outcome: "ok", settle };
}

/**
 * What a reset writes.
 * `denied` is a signed-in account that is not the owner. `error` is a failed
 * write the owner can retry.
 */
export type ResetOutcome =
  | { outcome: "ok"; removed: number }
  | { outcome: "denied" }
  | { outcome: "error" };

/**
 * What the topics-page settle test wrote.
 * `denied` is an expected refusal (a signed-in account that is not the owner).
 * `error` is a failed write the owner can retry.
 */
export type SettleTestOutcome =
  | { outcome: "ok"; written: number }
  | { outcome: "denied" }
  | { outcome: "error" };

/**
 * Owner only. Fills the signed-in owner's account with progress for one module
 * so the Continue on that module's last card either passes (when `pass` is
 * true) or fails the 90% line (when it is false). The card stays open; the
 * helper only writes the rows the last Continue reads. The module attempt row
 * is left as it is.
 */
export async function settleTestModuleProgress(
  moduleId: string,
  pass: boolean,
): Promise<SettleTestOutcome> {
  const who = await caller();
  const service = createServiceClient();
  if (!who) return { outcome: "error" };
  if (!who.admin) return { outcome: "denied" };
  if (!service) {
    await logError({
      source: "settleTestModuleProgress",
      message: "service client unavailable",
      context: { moduleId, pass },
      user: { id: who.id, label: who.label },
    });
    return { outcome: "error" };
  }
  const { data, error } = await service.rpc("settle_test_module", {
    p_user_id: who.id,
    p_module_id: moduleId,
    p_pass: pass,
  });
  if (error) {
    await logError({
      source: "settleTestModuleProgress",
      message: error.message || "settle_test_module failed",
      error,
      context: { moduleId, pass },
      user: { id: who.id, label: who.label },
    });
    return { outcome: "error" };
  }
  const written = whole(data);
  return { outcome: "ok", written: written ?? 0 };
}

/**
 * Owner only. Clears account progress for the signed-in user, so only the
 * logged-in account is reset. With a `moduleId` it clears that one module:
 * that module's `progress` and `topic_progress` rows plus its
 * `module_progress` row, so the module attempt returns to 1. With no
 * `moduleId` it clears every module, which is what the study map's button does.
 * The caller drops this device's exercise drafts for the same cards.
 */
export async function resetSavedProgress(moduleId?: string): Promise<ResetOutcome> {
  const who = await caller();
  const service = createServiceClient();
  if (!who) return { outcome: "error" };
  if (!who.admin) return { outcome: "denied" };
  if (!service) {
    await logError({
      source: "resetSavedProgress",
      message: "service client unavailable",
      context: { moduleId: moduleId ?? null },
      user: { id: who.id, label: who.label },
    });
    return { outcome: "error" };
  }
  const { data, error } = await service.rpc("reset_student_progress", {
    p_user_id: who.id,
    p_module_id: moduleId ?? null,
  });
  if (error) {
    await logError({
      source: "resetSavedProgress",
      message: error.message || "reset_student_progress failed",
      error,
      context: { moduleId: moduleId ?? null },
      user: { id: who.id, label: who.label },
    });
    return { outcome: "error" };
  }
  const removed = whole(data);
  return { outcome: "ok", removed: removed ?? 0 };
}
