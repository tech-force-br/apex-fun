import type { Locale } from "@/lib/locale";
import { richPlainParagraphs } from "@/lib/rich-text";

export type LocalizedText = Record<Locale, string>;

export type TopicLock = "open" | "current" | "locked";

export type ModuleStatus = "open" | "coming_later";

/** One compiler error text, with the message shown when the student's code fails to compile and the error contains `text`. */
export type CompileFailMatch = {
  id: string;
  text: string;
  messages: LocalizedText;
};

/** Shared by every exercise. Explains one compile error. It is not stored on a card. */
export type CompileFailTest = {
  id: string;
  match: CompileFailMatch;
  previewCode: string;
};

/** A plain assignment to `name` uses `value` before this hidden test runs. */
export type ValueReplacement = {
  id: string;
  name: string;
  value: string;
};

export type HiddenTest = {
  id: string;
  checkApex: string;
  messages: LocalizedText;
  previewCode: string;
  replacements: ValueReplacement[];
};

export type TheoryCard = {
  id: string;
  type: "theory";
  bodies: LocalizedText;
  sampleApex: string;
  /**
   * Explicitly false when this card came from the map or module page read,
   * which loads structure only. Absent (a loaded card) otherwise. The card
   * page read for its topic fills the body. See specs/12-data-model.md.
   */
  bodiesLoaded?: boolean;
};

export type ExerciseCard = {
  id: string;
  type: "exercise";
  prompts: LocalizedText;
  hiddenTests: HiddenTest[];
  /** Explicitly false on the map and module page reads. Absent when loaded. */
  bodiesLoaded?: boolean;
};

export type Card = TheoryCard | ExerciseCard;

export type Topic = {
  id: string;
  names: LocalizedText;
  cards: Card[];
};

export type CurriculumModule = {
  id: string;
  names: LocalizedText;
  status: ModuleStatus;
  topics: Topic[];
};

export const emptyLocalizedText: LocalizedText = { en: "", "pt-BR": "" };

export function getModule(id: string, modules: CurriculumModule[]) {
  return modules.find((item) => item.id === id);
}

export function getTopic(
  selected: CurriculumModule | undefined,
  topicId: string,
) {
  return selected?.topics.find((item) => item.id === topicId);
}

export function getCard(topic: Topic | undefined, cardId: string) {
  return topic?.cards.find((item) => item.id === cardId);
}

function exerciseCardCount(topic: Topic) {
  return topic.cards.filter((card) => card.type === "exercise").length;
}

export type TopicListMeta =
  | { kind: "theory" }
  | { kind: "exercises"; count: number }
  | { kind: "theory-and-exercises"; count: number };

/** Topic-list fact from the theory and exercise cards that exist. */
export function topicListMeta(topic: Topic): TopicListMeta | undefined {
  const exercises = exerciseCardCount(topic);
  const hasTheory = topic.cards.some((card) => card.type === "theory");
  if (hasTheory && exercises > 0) {
    return { kind: "theory-and-exercises", count: exercises };
  }
  if (exercises > 0) return { kind: "exercises", count: exercises };
  if (hasTheory) return { kind: "theory" };
  return undefined;
}

/**
 * Finished when every card on the topic is finished.
 * An empty card list stays unfinished. There is no required card count.
 */
export function topicIsComplete(
  topic: Topic,
  finished: ReadonlySet<string>,
) {
  return (
    topic.cards.length > 0 &&
    topic.cards.every((card) => finished.has(card.id))
  );
}

/**
 * Share of topics finished, as a whole percent at or below the exact rate.
 * A topic counts when every card on it is finished. An empty topic list is 0%.
 * The map shows this on an open module that is not complete.
 */
export function moduleTopicsDonePercent(
  module: CurriculumModule,
  finished: ReadonlySet<string>,
) {
  const total = module.topics.length;
  if (total === 0) return 0;
  const done = module.topics.filter((topic) =>
    topicIsComplete(topic, finished),
  ).length;
  return Math.floor((done * 100) / total);
}

/**
 * Share of cards finished, as a whole percent at or below the exact rate.
 * An empty card list is 0%. A finished topic is 100%, and the topic list
 * shows a check for that topic instead of this percent.
 */
export function topicDonePercent(
  topic: Topic,
  finished: ReadonlySet<string>,
) {
  const total = topic.cards.length;
  if (total === 0) return 0;
  const done = topic.cards.filter((card) => finished.has(card.id)).length;
  return Math.floor((done * 100) / total);
}

/**
 * The last card on the topic is finished.
 * The progress bar and Continue use this. An empty card list stays unfinished.
 */
export function lastCardFinished(
  topic: Topic,
  finished: ReadonlySet<string>,
) {
  const last = topic.cards[topic.cards.length - 1];
  return last !== undefined && finished.has(last.id);
}

/** Student progress only. The first unfinished step is current. Later steps are locked. */
function stepLock(index: number, firstUnfinished: number): TopicLock {
  if (firstUnfinished < 0 || index < firstUnfinished) return "open";
  if (index === firstUnfinished) return "current";
  return "locked";
}

/**
 * Owner map access, applied after the student lock.
 * A locked step becomes open. The current step stays current.
 */
function withOwnerAccess(lock: TopicLock, unlockAll: boolean): TopicLock {
  if (unlockAll && lock === "locked") return "open";
  return lock;
}

/** Coming-later modules stay locked for students. The owner can open them. */
export function moduleAvailability(
  status: ModuleStatus,
  unlockAll: boolean,
): TopicLock {
  return withOwnerAccess(status === "open" ? "open" : "locked", unlockAll);
}

/**
 * First unfinished topic in an open module is current.
 * Finished topics stay open. Later topics stay locked.
 * The owner can open every topic, including in a coming-later module.
 */
export function topicAvailability(
  status: ModuleStatus,
  topics: Topic[],
  topicIndex: number,
  finished: ReadonlySet<string>,
  unlockAll: boolean,
): TopicLock {
  const firstUnfinished = topics.findIndex(
    (topic) => !topicIsComplete(topic, finished),
  );
  if (!unlockAll && status !== "open") return "locked";
  return withOwnerAccess(stepLock(topicIndex, firstUnfinished), unlockAll);
}

/** What one topic row shows. A finished unlocked topic is done. */
export type TopicRowState =
  | { kind: "done" }
  | { kind: "current"; percent: number }
  | { kind: "open" }
  | { kind: "locked" };

export function topicRowState(
  lock: TopicLock,
  topic: Topic,
  finished: ReadonlySet<string>,
): TopicRowState {
  if (lock !== "locked" && topicIsComplete(topic, finished)) return { kind: "done" };
  if (lock === "current") {
    return { kind: "current", percent: topicDonePercent(topic, finished) };
  }
  if (lock === "locked") return { kind: "locked" };
  return { kind: "open" };
}

/** Finished cards stay open. The next unfinished card is current. The owner can open later cards. */
export function cardAvailability(
  topic: Topic,
  cardIndex: number,
  finished: ReadonlySet<string>,
  unlockAll: boolean,
): TopicLock {
  const firstUnfinished = topic.cards.findIndex(
    (card) => !finished.has(card.id),
  );
  return withOwnerAccess(stepLock(cardIndex, firstUnfinished), unlockAll);
}

/** Circle on a card row. Ignores owner unlock. The first unfinished card is next. */
export type CardMark = "done" | "next" | "later";

export function cardMark(
  topic: Topic,
  cardIndex: number,
  finished: ReadonlySet<string>,
): CardMark {
  if (finished.has(topic.cards[cardIndex].id)) return "done";
  const firstUnfinished = topic.cards.findIndex(
    (card) => !finished.has(card.id),
  );
  if (cardIndex === firstUnfinished) return "next";
  return "later";
}

/**
 * Card title: the first paragraph of a theory body, or the exercise prompt.
 * A card from the map or module page read carries no body, so its title falls
 * back to the generic theory or exercise wording. The card page read sets the
 * body and the real title. See specs/12-data-model.md.
 */
export function cardLabel(card: Card, locale: Locale) {
  const text =
    card.type === "theory" ? card.bodies[locale] : card.prompts[locale];
  const title = richPlainParagraphs(text)[0];
  if (!title) {
    if (locale === "pt-BR") {
      return card.type === "theory" ? "Card de teoria" : "Card de exercício";
    }
    return card.type === "theory" ? "Theory card" : "Exercise card";
  }
  return title;
}
