"use client";

import { useSyncExternalStore } from "react";
import {
  emptyLocalizedText,
  getCard,
  getModule,
  getTopic,
  type Card,
  type CompileFailMatch,
  type CompileFailTest,
  type CurriculumModule,
  type ExerciseCard,
  type HiddenTest,
  type LocalizedText,
  type ValueReplacement,
  type ModuleStatus,
  type TheoryCard,
  type Topic,
} from "@/lib/curriculum";
import { canonicalRichText, richTextIsBlank } from "@/lib/rich-text";
import { classifyReplacements } from "@/lib/value-replacements";

export type SaveIssue = {
  code:
    | "name_en"
    | "name_pt"
    | "body_en"
    | "body_pt"
    | "prompt_en"
    | "prompt_pt"
    | "need_hidden_test"
    | "test_check"
    | "test_message_en"
    | "test_message_pt"
    | "replacement_fields"
    | "replacement_duplicate"
    | "compile_match"
    | "compile_message_en"
    | "compile_message_pt"
    | "missing";
  testIndex?: number;
};

export type StoreResult =
  | { ok: true; id: string }
  | { ok: false; issues: SaveIssue[] };

export type ModuleDraft = {
  names: LocalizedText;
  status: ModuleStatus;
};

export type TopicDraft = {
  names: LocalizedText;
};

export type TheoryDraft = Omit<TheoryCard, "id">;
export type ExerciseDraft = Omit<ExerciseCard, "id">;
export type CardDraft = TheoryDraft | ExerciseDraft;

const listeners = new Set<() => void>();
const emptyModules: CurriculumModule[] = [];
const emptyCompileFails: CompileFailTest[] = [];
let snapshot: CurriculumModule[] = emptyModules;
let compileFailSnapshot: CompileFailTest[] = emptyCompileFails;
let adoptedModules: CurriculumModule[] | null = null;
let adoptedTests: CompileFailTest[] | null = null;

/**
 * Copies a Supabase load into the tab store.
 * The same array does not reset later edits. This does not notify:
 * the hook that adopts the load reads the snapshot in this render.
 */
function adoptModules(modules: CurriculumModule[]) {
  if (adoptedModules === modules) return;
  snapshot = structuredClone(modules);
  adoptedModules = modules;
}

function adoptTests(tests: CompileFailTest[]) {
  if (adoptedTests === tests) return;
  compileFailSnapshot = structuredClone(tests);
  adoptedTests = tests;
}

function notify() {
  for (const listener of listeners) listener();
}

function commit(next: CurriculumModule[]) {
  snapshot = next;
  notify();
}

function cloneCurriculum() {
  return structuredClone(snapshot);
}

function subscribeCurriculum(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  return () => {
    listeners.delete(onStoreChange);
  };
}

function getCurriculumSnapshot() {
  return snapshot;
}

function getCompileFailSnapshot() {
  return compileFailSnapshot;
}

export function useCurriculumModules(initial?: CurriculumModule[]) {
  if (initial) adoptModules(initial);
  const server = initial ?? adoptedModules ?? emptyModules;
  return useSyncExternalStore(
    subscribeCurriculum,
    getCurriculumSnapshot,
    () => server,
  );
}

export function useCompileFailTests(initial?: CompileFailTest[]) {
  if (initial) adoptTests(initial);
  const server = initial ?? adoptedTests ?? emptyCompileFails;
  return useSyncExternalStore(
    subscribeCurriculum,
    getCompileFailSnapshot,
    () => server,
  );
}

function isBlank(value: string) {
  return value.trim().length === 0;
}

function trimText(value: LocalizedText): LocalizedText {
  return { en: value.en.trim(), "pt-BR": value["pt-BR"].trim() };
}

function trimRichText(value: LocalizedText): LocalizedText {
  return {
    en: canonicalRichText(value.en),
    "pt-BR": canonicalRichText(value["pt-BR"]),
  };
}

function slugify(value: string) {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "item";
}

function uniqueId(used: string[], base: string) {
  if (!used.includes(base)) return base;
  let n = 2;
  while (used.includes(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

export function moveById<T extends { id: string }>(
  list: T[],
  id: string,
  direction: -1 | 1,
) {
  const index = list.findIndex((item) => item.id === id);
  const nextIndex = index + direction;
  if (index < 0 || nextIndex < 0 || nextIndex >= list.length) return list;
  const copy = list.slice();
  const [item] = copy.splice(index, 1);
  copy.splice(nextIndex, 0, item);
  return copy;
}

function missingResult(): StoreResult {
  return { ok: false, issues: [{ code: "missing" }] };
}

function withModule(
  moduleId: string,
  fn: (selected: CurriculumModule) => void | boolean,
) {
  const next = cloneCurriculum();
  const selected = getModule(moduleId, next);
  if (!selected) return false;
  if (fn(selected) === false) return false;
  commit(next);
  return true;
}

function withTopic(
  moduleId: string,
  topicId: string,
  fn: (topic: Topic) => void | boolean,
) {
  const next = cloneCurriculum();
  const topic = getTopic(getModule(moduleId, next), topicId);
  if (!topic) return false;
  if (fn(topic) === false) return false;
  commit(next);
  return true;
}

export function validateNames(names: LocalizedText): SaveIssue[] {
  const issues: SaveIssue[] = [];
  if (isBlank(names.en)) issues.push({ code: "name_en" });
  if (isBlank(names["pt-BR"])) issues.push({ code: "name_pt" });
  return issues;
}

export function validateCard(draft: CardDraft): SaveIssue[] {
  if (draft.type === "theory") {
    const issues: SaveIssue[] = [];
    if (richTextIsBlank(draft.bodies.en)) issues.push({ code: "body_en" });
    if (richTextIsBlank(draft.bodies["pt-BR"])) issues.push({ code: "body_pt" });
    return issues;
  }

  const issues: SaveIssue[] = [];
  if (richTextIsBlank(draft.prompts.en)) issues.push({ code: "prompt_en" });
  if (richTextIsBlank(draft.prompts["pt-BR"])) issues.push({ code: "prompt_pt" });
  if (draft.hiddenTests.length === 0) {
    issues.push({ code: "need_hidden_test" });
    return issues;
  }

  draft.hiddenTests.forEach((test, testIndex) => {
    if (isBlank(test.checkApex)) {
      issues.push({ code: "test_check", testIndex });
    }
    if (isBlank(test.messages.en)) {
      issues.push({ code: "test_message_en", testIndex });
    }
    if (isBlank(test.messages["pt-BR"])) {
      issues.push({ code: "test_message_pt", testIndex });
    }
    issues.push(...replacementIssues(test, testIndex));
  });
  return issues;
}

function replacementIssues(test: HiddenTest, testIndex: number): SaveIssue[] {
  const classified = classifyReplacements(test.replacements);
  const issues: SaveIssue[] = [];
  if (classified.fields) issues.push({ code: "replacement_fields", testIndex });
  if (classified.duplicate) {
    issues.push({ code: "replacement_duplicate", testIndex });
  }
  return issues;
}

export function validateCompileFailTests(
  tests: readonly CompileFailTest[],
): SaveIssue[] {
  const issues: SaveIssue[] = [];
  tests.forEach((test, testIndex) => {
    const match = test.match;
    if (!match || isBlank(match.text)) {
      issues.push({ code: "compile_match", testIndex });
    }
    if (!match || isBlank(match.messages.en)) {
      issues.push({ code: "compile_message_en", testIndex });
    }
    if (!match || isBlank(match.messages["pt-BR"])) {
      issues.push({ code: "compile_message_pt", testIndex });
    }
  });
  return issues;
}

function toTheoryCard(id: string, draft: TheoryDraft): TheoryCard {
  return {
    id,
    type: "theory",
    bodies: trimRichText(draft.bodies),
    sampleApex: draft.sampleApex.trim(),
  };
}

function toExerciseCard(id: string, draft: ExerciseDraft): ExerciseCard {
  return {
    id,
    type: "exercise",
    prompts: trimRichText(draft.prompts),
    hiddenTests: draft.hiddenTests.map((test) => ({
      id: test.id,
      checkApex: test.checkApex.trim(),
      messages: trimText(test.messages),
      previewCode: test.previewCode,
      replacements: savedReplacements(test.replacements),
    })),
  };
}

function toCard(id: string, draft: CardDraft): Card {
  return draft.type === "theory"
    ? toTheoryCard(id, draft)
    : toExerciseCard(id, draft);
}

export function emptyCompileMatch(): CompileFailMatch {
  return {
    id: crypto.randomUUID(),
    text: "",
    messages: { ...emptyLocalizedText },
  };
}

export function emptyValueReplacement(): ValueReplacement {
  return { id: crypto.randomUUID(), name: "", value: "" };
}

function savedReplacements(rows: readonly ValueReplacement[]): ValueReplacement[] {
  return classifyReplacements(rows).accepted.flatMap((row) =>
    row.id ? [{ id: row.id, name: row.name, value: row.value }] : [],
  );
}

export function emptyHiddenTest(): HiddenTest {
  return {
    id: crypto.randomUUID(),
    checkApex: "",
    messages: { ...emptyLocalizedText },
    previewCode: "",
    replacements: [],
  };
}

export function emptyCompileFailTest(): CompileFailTest {
  return {
    id: crypto.randomUUID(),
    match: emptyCompileMatch(),
    previewCode: "",
  };
}

function toCompileFailTest(test: CompileFailTest): CompileFailTest {
  return {
    id: test.id,
    previewCode: test.previewCode,
    match: {
      id: test.match.id,
      text: test.match.text.trim(),
      messages: trimText(test.match.messages),
    },
  };
}

export function saveCompileFailTests(drafts: CompileFailTest[]): StoreResult {
  const issues = validateCompileFailTests(drafts);
  if (issues.length > 0) return { ok: false, issues };
  compileFailSnapshot = drafts.map(toCompileFailTest);
  notify();
  return { ok: true, id: "compile-fail" };
}

export function emptyTheoryDraft(): TheoryDraft {
  return {
    type: "theory",
    bodies: { ...emptyLocalizedText },
    sampleApex: "",
  };
}

export function emptyExerciseDraft(): ExerciseDraft {
  return {
    type: "exercise",
    prompts: { ...emptyLocalizedText },
    hiddenTests: [emptyHiddenTest()],
  };
}

export function cardToDraft(card: Card): CardDraft {
  if (card.type === "theory") {
    return {
      type: "theory",
      bodies: { ...card.bodies },
      sampleApex: card.sampleApex,
    };
  }
  return {
    type: "exercise",
    prompts: { ...card.prompts },
    hiddenTests: structuredClone(card.hiddenTests),
  };
}

export function createModule(draft: ModuleDraft): StoreResult {
  const issues = validateNames(draft.names);
  if (issues.length > 0) return { ok: false, issues };
  const next = cloneCurriculum();
  const id = uniqueId(
    next.map((item) => item.id),
    slugify(draft.names.en),
  );
  next.push({
    id,
    names: trimText(draft.names),
    status: draft.status,
    topics: [],
  });
  commit(next);
  return { ok: true, id };
}

export function updateModule(moduleId: string, draft: ModuleDraft): StoreResult {
  const issues = validateNames(draft.names);
  if (issues.length > 0) return { ok: false, issues };
  const found = withModule(moduleId, (selected) => {
    selected.names = trimText(draft.names);
    selected.status = draft.status;
  });
  if (!found) return missingResult();
  return { ok: true, id: moduleId };
}

export function removeModule(moduleId: string) {
  commit(cloneCurriculum().filter((item) => item.id !== moduleId));
}

export function moveModule(moduleId: string, direction: -1 | 1) {
  commit(moveById(cloneCurriculum(), moduleId, direction));
}

export function createTopic(moduleId: string, draft: TopicDraft): StoreResult {
  const issues = validateNames(draft.names);
  if (issues.length > 0) return { ok: false, issues };
  let id = "";
  const found = withModule(moduleId, (selected) => {
    id = uniqueId(
      selected.topics.map((item) => item.id),
      slugify(draft.names.en),
    );
    selected.topics.push({
      id,
      names: trimText(draft.names),
      cards: [],
    });
  });
  if (!found) return missingResult();
  return { ok: true, id };
}

export function updateTopic(
  moduleId: string,
  topicId: string,
  draft: TopicDraft,
): StoreResult {
  const issues = validateNames(draft.names);
  if (issues.length > 0) return { ok: false, issues };
  const found = withTopic(moduleId, topicId, (topic) => {
    topic.names = trimText(draft.names);
  });
  if (!found) return missingResult();
  return { ok: true, id: topicId };
}

export function removeTopic(moduleId: string, topicId: string) {
  withModule(moduleId, (selected) => {
    selected.topics = selected.topics.filter((item) => item.id !== topicId);
  });
}

export function moveTopic(
  moduleId: string,
  topicId: string,
  direction: -1 | 1,
) {
  withModule(moduleId, (selected) => {
    selected.topics = moveById(selected.topics, topicId, direction);
  });
}

export function createCard(
  moduleId: string,
  topicId: string,
  draft: CardDraft,
): StoreResult {
  const issues = validateCard(draft);
  if (issues.length > 0) return { ok: false, issues };
  const id = crypto.randomUUID();
  const found = withTopic(moduleId, topicId, (topic) => {
    topic.cards.push(toCard(id, draft));
  });
  if (!found) return missingResult();
  return { ok: true, id };
}

export function updateCard(
  moduleId: string,
  topicId: string,
  cardId: string,
  draft: CardDraft,
): StoreResult {
  const issues = validateCard(draft);
  if (issues.length > 0) return { ok: false, issues };
  const found = withTopic(moduleId, topicId, (topic) => {
    if (!getCard(topic, cardId)) return false;
    topic.cards = topic.cards.map((card) =>
      card.id === cardId ? toCard(cardId, draft) : card,
    );
  });
  if (!found) return missingResult();
  return { ok: true, id: cardId };
}

export function removeCard(moduleId: string, topicId: string, cardId: string) {
  withTopic(moduleId, topicId, (topic) => {
    topic.cards = topic.cards.filter((item) => item.id !== cardId);
  });
}

export function moveCard(
  moduleId: string,
  topicId: string,
  cardId: string,
  direction: -1 | 1,
) {
  withTopic(moduleId, topicId, (topic) => {
    topic.cards = moveById(topic.cards, cardId, direction);
  });
}
