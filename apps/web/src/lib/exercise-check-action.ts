"use server";

import { cookies } from "next/headers";
import { loadScoredExercise } from "@/lib/curriculum-db";
import type {
  CompileFailMatch,
  CompileFailTest,
  HiddenTest,
  ValueReplacement,
} from "@/lib/curriculum";
import type { Locale } from "@/lib/locale";
import { logError } from "@/lib/logger";
import {
  MOCK_SESSION_COOKIE,
  parseMockSessionCookie,
  sessionIsAdmin,
} from "@/lib/mock-auth";
import { postToRunner } from "@/lib/runner";
import { saveExerciseRun } from "@/lib/progress-db";
import {
  scoreCompileFailPreview,
  scoreExercise,
  type ExerciseCheck,
} from "@/lib/score-run";

const MAX_SOURCE = 20_000;

const copy = {
  en: {
    passed: "Passed.",
    runnerDown: "The runner on this machine did not answer. Start it and try again.",
    saveFailed: "This run could not be saved. Try again.",
    signIn: "Sign in again to check this exercise.",
    missing: "This exercise is not in the saved curriculum.",
    needCheck: "Add check Apex before running this preview.",
    needMatch: "Add a compile-fail match before running this preview.",
    compiled: "This sample compiled, so this explanation would be skipped.",
    unmatched:
      "This sample failed to compile, and no match text on this test is in the error.",
  },
  "pt-BR": {
    passed: "Passou.",
    runnerDown: "O runner nesta máquina não respondeu. Inicie-o e tente de novo.",
    saveFailed: "Não foi possível salvar esta tentativa. Tente de novo.",
    signIn: "Entre de novo para verificar este exercício.",
    missing: "Este exercício não está no currículo salvo.",
    needCheck: "Adicione o Apex de verificação antes de rodar esta prévia.",
    needMatch: "Adicione um texto de falha de compilação antes de rodar esta prévia.",
    compiled: "Este exemplo compilou, então esta explicação seria pulada.",
    unmatched:
      "Este exemplo não compilou, e nenhum texto deste teste está no erro.",
  },
} as const;

function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "pt-BR";
}

async function signedIn() {
  const store = await cookies();
  return parseMockSessionCookie(store.get(MOCK_SESSION_COOKIE)?.value);
}

function withPassLabel(result: ExerciseCheck, locale: Locale): ExerciseCheck {
  if (result.unavailable) {
    return { ...result, message: copy[locale].runnerDown };
  }
  if (result.passed) {
    return { ...result, message: copy[locale].passed };
  }
  return result;
}

function asText(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  if (value.length > max) return null;
  return value;
}

function asMatch(value: unknown): CompileFailMatch | null {
  if (!value || typeof value !== "object") return null;
  const match = value as {
    id?: unknown;
    text?: unknown;
    messages?: { en?: unknown; "pt-BR"?: unknown };
  };
  const matchId = asText(match.id, 200);
  const text = asText(match.text, 2_000);
  const en = asText(match.messages?.en, 2_000);
  const pt = asText(match.messages?.["pt-BR"], 2_000);
  if (!matchId || text == null || en == null || pt == null) return null;
  return { id: matchId, text, messages: { en, "pt-BR": pt } };
}

function asReplacements(value: unknown): ValueReplacement[] | null {
  if (value == null) return [];
  if (!Array.isArray(value) || value.length > 20) return null;
  const rows: ValueReplacement[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const row = item as ValueReplacement;
    const id = asText(row.id, 200);
    const name = asText(row.name, 80);
    const next = asText(row.value, 500);
    if (!id || name == null || next == null) return null;
    rows.push({ id, name, value: next });
  }
  return rows;
}

function asTest(value: unknown): HiddenTest | null {
  if (!value || typeof value !== "object") return null;
  const test = value as HiddenTest;
  const id = asText(test.id, 200);
  const checkApex = asText(test.checkApex, MAX_SOURCE);
  const previewCode = asText(test.previewCode, MAX_SOURCE);
  const replacements = asReplacements(test.replacements);
  if (!id || checkApex == null || previewCode == null || !replacements) return null;
  const en = asText(test.messages?.en, 2_000);
  const pt = asText(test.messages?.["pt-BR"], 2_000);
  if (en == null || pt == null) return null;
  return {
    id,
    checkApex,
    messages: { en, "pt-BR": pt },
    previewCode,
    replacements,
  };
}

function asCompileFailTest(value: unknown): CompileFailTest | null {
  if (!value || typeof value !== "object") return null;
  const test = value as CompileFailTest;
  const id = asText(test.id, 200);
  const previewCode = asText(test.previewCode, MAX_SOURCE);
  const match = asMatch(test.match);
  if (!id || previewCode == null || !match) return null;
  return { id, previewCode, match };
}

function asCompileFailList(value: unknown): CompileFailTest[] | null {
  if (!Array.isArray(value) || value.length > 40) return null;
  const tests: CompileFailTest[] = [];
  for (const item of value) {
    const test = asCompileFailTest(item);
    if (!test) return null;
    tests.push(test);
  }
  return tests;
}

function blocked(message: string): ExerciseCheck {
  return { passed: false, unavailable: true, message, log: "" };
}

export async function validateExercise(
  cardId: string,
  code: string,
  locale: Locale,
): Promise<ExerciseCheck> {
  const lang = isLocale(locale) ? locale : "en";
  const session = await signedIn();
  if (!session) return blocked(copy[lang].signIn);
  if (typeof cardId !== "string" || typeof code !== "string" || code.length > MAX_SOURCE) {
    return blocked(copy[lang].runnerDown);
  }

  const loaded = await loadScoredExercise(cardId);
  if (!loaded.ok) {
    // loadScoredExercise writes its own log. A missing exercise is a content
    // gap the owner must fix, so record it here with the card id.
    if (loaded.reason === "missing") {
      await logError({
        source: "validateExercise",
        message: "exercise is not in the saved curriculum",
        context: { cardId },
        user: { label: session.email },
      });
    }
    return blocked(loaded.reason === "missing" ? copy[lang].missing : copy[lang].runnerDown);
  }

  const result = await scoreExercise(
    loaded.exercise.compileFailTests,
    loaded.exercise.hiddenTests,
    code,
    lang,
    postToRunner,
  );
  if (result.unavailable) {
    await logError({
      source: "validateExercise",
      message: "runner did not answer",
      context: { cardId },
      user: { label: session.email },
    });
    return withPassLabel(result, lang);
  }
  const saved = await saveExerciseRun(cardId, result.passed, code);
  if (!saved) {
    await logError({
      source: "validateExercise",
      message: "scored run could not be saved",
      context: { cardId, passed: result.passed },
      user: { label: session.email },
    });
    return blocked(copy[lang].saveFailed);
  }
  return { ...withPassLabel(result, lang), saved };
}

export async function previewHiddenTest(
  input: unknown,
  compileFailInput: unknown,
  locale: Locale,
): Promise<ExerciseCheck> {
  const lang = isLocale(locale) ? locale : "en";
  const session = await signedIn();
  if (!session || !sessionIsAdmin(session)) return blocked(copy[lang].signIn);

  const test = asTest(input);
  const shared = asCompileFailList(compileFailInput);
  if (!test || !shared) return blocked(copy[lang].runnerDown);
  if (test.checkApex.trim().length === 0) {
    return blocked(copy[lang].needCheck);
  }

  const result = await scoreExercise(
    shared,
    [test],
    test.previewCode,
    lang,
    postToRunner,
  );
  return withPassLabel(result, lang);
}

export async function previewCompileFailTest(
  input: unknown,
  locale: Locale,
): Promise<ExerciseCheck> {
  const lang = isLocale(locale) ? locale : "en";
  const session = await signedIn();
  if (!session || !sessionIsAdmin(session)) return blocked(copy[lang].signIn);

  const test = asCompileFailTest(input);
  if (!test) return blocked(copy[lang].runnerDown);
  if (test.match.text.trim().length === 0) {
    return blocked(copy[lang].needMatch);
  }

  const result = await scoreCompileFailPreview(test, lang, postToRunner);
  if (result.kind === "unavailable") return blocked(copy[lang].runnerDown);
  if (result.kind === "compiled") {
    return {
      passed: false,
      unavailable: false,
      message: copy[lang].compiled,
      log: result.log,
    };
  }
  if (result.kind === "unmatched") {
    return {
      passed: false,
      unavailable: false,
      message: copy[lang].unmatched,
      log: result.log,
    };
  }
  return {
    passed: false,
    unavailable: false,
    message: result.message,
    log: result.log,
  };
}
