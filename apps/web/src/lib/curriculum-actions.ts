"use server";

import { revalidatePath } from "next/cache";
import type {
  Card,
  CompileFailMatch,
  CompileFailTest,
  CurriculumModule,
  ExerciseCard,
  HiddenTest,
  LocalizedText,
  TheoryCard,
  Topic,
  ValueReplacement,
  ModuleStatus,
} from "@/lib/curriculum";
import { isRecord } from "@/lib/db-row";
import {
  validateCard,
  validateCompileFailTests,
  validateNames,
} from "@/lib/curriculum-save-rules";
import { saveOwnerCurriculum } from "@/lib/curriculum-write";
import { logError } from "@/lib/logger";

/**
 * Owner builder save. Specs: specs/08-content-admin.md
 *
 * The browser sends the whole builder payload. The payload is re-checked here
 * before it reaches the database, because a Server Action input is untrusted.
 * Only the owner (`profiles.is_admin`) can write; `saveOwnerCurriculum` enforces
 * that. Revalidates the study map and the admin builder so a refresh shows the
 * saved rows.
 */

export type SaveResult = { ok: true } | { ok: false; message: string };

function text(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function localized(value: unknown): LocalizedText | null {
  if (!isRecord(value)) return null;
  const en = text(value.en);
  const pt = text(value["pt-BR"]);
  if (en == null || pt == null) return null;
  return { en, "pt-BR": pt };
}

function status(value: unknown): ModuleStatus | null {
  return value === "open" || value === "coming_later" ? value : null;
}

function match(value: unknown): CompileFailMatch | null {
  if (!isRecord(value)) return null;
  const id = text(value.id);
  const body = text(value.text);
  const messages = localized(value.messages);
  if (!id || body == null || !messages) return null;
  return { id, text: body, messages };
}

function compileFailTest(value: unknown): CompileFailTest | null {
  if (!isRecord(value)) return null;
  const id = text(value.id);
  const previewCode = text(value.previewCode);
  const testMatch = match(value.match);
  if (!id || previewCode == null || !testMatch) return null;
  return { id, match: testMatch, previewCode };
}

function valueReplacement(value: unknown): ValueReplacement | null {
  if (!isRecord(value)) return null;
  const id = text(value.id);
  const name = text(value.name);
  const replacement = text(value.value);
  if (!id || name == null || replacement == null) return null;
  return { id, name, value: replacement };
}

function hiddenTest(value: unknown): HiddenTest | null {
  if (!isRecord(value)) return null;
  const id = text(value.id);
  const checkApex = text(value.checkApex);
  const messages = localized(value.messages);
  const previewCode = text(value.previewCode);
  if (!id || checkApex == null || !messages || previewCode == null) return null;
  if (!Array.isArray(value.replacements)) return null;
  const replacements: ValueReplacement[] = [];
  for (const row of value.replacements) {
    const parsed = valueReplacement(row);
    if (!parsed) return null;
    replacements.push(parsed);
  }
  return { id, checkApex, messages, previewCode, replacements };
}

function card(value: unknown): Card | null {
  if (!isRecord(value)) return null;
  const id = text(value.id);
  if (!id) return null;
  if (value.type === "theory") {
    const bodies = localized(value.bodies);
    const sampleApex = text(value.sampleApex);
    if (!bodies || sampleApex == null) return null;
    return { id, type: "theory", bodies, sampleApex } satisfies TheoryCard;
  }
  if (value.type === "exercise") {
    const prompts = localized(value.prompts);
    if (!prompts || !Array.isArray(value.hiddenTests)) return null;
    const hiddenTests: HiddenTest[] = [];
    for (const row of value.hiddenTests) {
      const parsed = hiddenTest(row);
      if (!parsed) return null;
      hiddenTests.push(parsed);
    }
    return { id, type: "exercise", prompts, hiddenTests } satisfies ExerciseCard;
  }
  return null;
}

function topic(value: unknown): Topic | null {
  if (!isRecord(value)) return null;
  const id = text(value.id);
  const names = localized(value.names);
  if (!id || !names || !Array.isArray(value.cards)) return null;
  const cards: Card[] = [];
  for (const row of value.cards) {
    const parsed = card(row);
    if (!parsed) return null;
    cards.push(parsed);
  }
  return { id, names, cards };
}

function module(value: unknown): CurriculumModule | null {
  if (!isRecord(value)) return null;
  const id = text(value.id);
  const names = localized(value.names);
  const moduleStatus = status(value.status);
  if (!id || !names || !moduleStatus || !Array.isArray(value.topics)) return null;
  const topics: Topic[] = [];
  for (const row of value.topics) {
    const parsed = topic(row);
    if (!parsed) return null;
    topics.push(parsed);
  }
  return { id, names, status: moduleStatus, topics };
}

function moduleList(value: unknown): CurriculumModule[] | null {
  if (!Array.isArray(value)) return null;
  const modules: CurriculumModule[] = [];
  for (const row of value) {
    const parsed = module(row);
    if (!parsed) return null;
    modules.push(parsed);
  }
  return modules;
}

function compileFailList(value: unknown): CompileFailTest[] | null {
  if (!Array.isArray(value)) return null;
  const tests: CompileFailTest[] = [];
  for (const row of value) {
    const parsed = compileFailTest(row);
    if (!parsed) return null;
    tests.push(parsed);
  }
  return tests;
}

const writeFailed = {
  ok: false as const,
  message: "The save did not reach the server. Your edits are still in this tab.",
};

const rulesFailed = {
  ok: false as const,
  message: "The save was blocked. A card or test breaks a save rule. Fix it and save again.",
};

const emptyFailed = {
  ok: false as const,
  message:
    "The save was blocked. The builder is empty, so saving would remove the whole curriculum.",
};

function refresh() {
  revalidatePath("/admin");
  revalidatePath("/study", "layout");
}

/** Re-runs the spec 08 save rules over the parsed payload. A Server Action input is untrusted. */
function hasRuleIssues(modules: CurriculumModule[], compileFails: CompileFailTest[]): boolean {
  for (const mod of modules) {
    if (validateNames(mod.names).length > 0) return true;
    for (const topic of mod.topics) {
      if (validateNames(topic.names).length > 0) return true;
      for (const card of topic.cards) {
        if (validateCard(card).length > 0) return true;
      }
    }
  }
  return validateCompileFailTests(compileFails).length > 0;
}

/** The whole builder payload. Modules plus the shared compile-fail list. */
export async function saveCurriculum(
  modulesInput: unknown,
  compileFailInput: unknown,
): Promise<SaveResult> {
  const modules = moduleList(modulesInput);
  const compileFails = compileFailList(compileFailInput);
  if (!modules || !compileFails) {
    await logError({ source: "saveCurriculum", message: "builder payload did not parse" });
    return writeFailed;
  }
  if (modules.length === 0) {
    await logError({
      source: "saveCurriculum",
      message: "builder payload was empty, save refused to protect the curriculum",
    });
    return emptyFailed;
  }
  if (hasRuleIssues(modules, compileFails)) {
    await logError({
      source: "saveCurriculum",
      message: "builder payload broke a save rule",
    });
    return rulesFailed;
  }
  const result = await saveOwnerCurriculum(modules, compileFails);
  if (!result.ok) return writeFailed;
  refresh();
  return { ok: true };
}
