import type {
  CompileFailTest,
  ExerciseCard,
  HiddenTest,
  LocalizedText,
  TheoryCard,
} from "@/lib/curriculum";
import { richTextIsBlank } from "@/lib/rich-text";
import { classifyReplacements } from "@/lib/value-replacements";

/**
 * Builder save rules. Specs: specs/08-content-admin.md
 *
 * Pure checks, no React and no "use client", so both the browser builder
 * (curriculum-store) and the owner Server Action (curriculum-actions) run the
 * same rules. A Server Action input is untrusted, so the server re-checks the
 * payload instead of trusting the tab.
 */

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

export type TheoryDraft = Omit<TheoryCard, "id">;
export type ExerciseDraft = Omit<ExerciseCard, "id">;
export type CardDraft = TheoryDraft | ExerciseDraft;

function isBlank(value: string) {
  return value.trim().length === 0;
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
