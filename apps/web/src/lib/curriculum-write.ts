import { isRecord } from "@/lib/db-row";
import type { CompileFailTest, CurriculumModule } from "@/lib/curriculum";
import { logError } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

/**
 * Owner builder save. Specs: specs/08-content-admin.md
 *
 * Writes the whole builder payload back to the shared content tables in one
 * pass: upsert every row, then prune the rows the owner removed. Runs with the
 * service-role client, but only after the caller is confirmed as the owner, so
 * a student session never writes content. The browser never sees the key.
 */

export type CurriculumWriteResult = { ok: true } | { ok: false };

type Caller = { id: string; label: string };

function callerLabel(user: { user_metadata?: unknown; email?: string | null }): string {
  const name = (user.user_metadata as { name?: unknown } | undefined)?.name;
  if (typeof name === "string" && name.trim().length > 0) return name.trim();
  if (typeof user.email === "string" && user.email.trim().length > 0) return user.email.trim();
  return "anon";
}

/** The owner only. `profiles.is_admin` is the single source, never a default. */
async function owner(): Promise<Caller | null> {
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
    if (profileError || !isRecord(profile) || profile.is_admin !== true) return null;
    return { id: user.id, label: callerLabel(user) };
  } catch {
    return null;
  }
}

function moduleRows(modules: readonly CurriculumModule[]) {
  return modules.map((mod, index) => ({
    id: mod.id,
    name_en: mod.names.en,
    name_pt_br: mod.names["pt-BR"],
    sort_order: index,
    status: mod.status,
  }));
}

function topicRows(modules: readonly CurriculumModule[]) {
  const rows: {
    id: string;
    module_id: string;
    name_en: string;
    name_pt_br: string;
    sort_order: number;
  }[] = [];
  for (const mod of modules) {
    mod.topics.forEach((topic, index) => {
      rows.push({
        id: topic.id,
        module_id: mod.id,
        name_en: topic.names.en,
        name_pt_br: topic.names["pt-BR"],
        sort_order: index,
      });
    });
  }
  return rows;
}

function cardRows(modules: readonly CurriculumModule[]) {
  const rows: {
    id: string;
    topic_id: string;
    card_type: "theory" | "exercise";
    sort_order: number;
  }[] = [];
  for (const mod of modules) {
    for (const topic of mod.topics) {
      topic.cards.forEach((card, index) => {
        rows.push({
          id: card.id,
          topic_id: topic.id,
          card_type: card.type,
          sort_order: index,
        });
      });
    }
  }
  return rows;
}

function theoryRows(modules: readonly CurriculumModule[]) {
  const rows: {
    card_id: string;
    body_en: string;
    body_pt_br: string;
    sample_apex: string;
  }[] = [];
  for (const mod of modules) {
    for (const topic of mod.topics) {
      for (const card of topic.cards) {
        if (card.type !== "theory") continue;
        rows.push({
          card_id: card.id,
          body_en: card.bodies.en,
          body_pt_br: card.bodies["pt-BR"],
          sample_apex: card.sampleApex,
        });
      }
    }
  }
  return rows;
}

function exerciseRows(modules: readonly CurriculumModule[]) {
  const rows: { card_id: string; prompt_en: string; prompt_pt_br: string }[] = [];
  for (const mod of modules) {
    for (const topic of mod.topics) {
      for (const card of topic.cards) {
        if (card.type !== "exercise") continue;
        rows.push({
          card_id: card.id,
          prompt_en: card.prompts.en,
          prompt_pt_br: card.prompts["pt-BR"],
        });
      }
    }
  }
  return rows;
}

function hiddenTestRows(modules: readonly CurriculumModule[]) {
  const rows: {
    id: string;
    exercise_id: string;
    sort_order: number;
    check_apex: string;
    message_en: string;
    message_pt_br: string;
    preview_code: string;
  }[] = [];
  for (const mod of modules) {
    for (const topic of mod.topics) {
      for (const card of topic.cards) {
        if (card.type !== "exercise") continue;
        card.hiddenTests.forEach((test, index) => {
          rows.push({
            id: test.id,
            exercise_id: card.id,
            sort_order: index,
            check_apex: test.checkApex,
            message_en: test.messages.en,
            message_pt_br: test.messages["pt-BR"],
            preview_code: test.previewCode,
          });
        });
      }
    }
  }
  return rows;
}

function replacementRows(modules: readonly CurriculumModule[]) {
  const rows: {
    id: string;
    hidden_test_id: string;
    sort_order: number;
    variable_name: string;
    apex_value: string;
  }[] = [];
  for (const mod of modules) {
    for (const topic of mod.topics) {
      for (const card of topic.cards) {
        if (card.type !== "exercise") continue;
        for (const test of card.hiddenTests) {
          test.replacements.forEach((replacement, index) => {
            rows.push({
              id: replacement.id,
              hidden_test_id: test.id,
              sort_order: index,
              variable_name: replacement.name,
              apex_value: replacement.value,
            });
          });
        }
      }
    }
  }
  return rows;
}

function compileFailRows(tests: readonly CompileFailTest[]) {
  return tests.map((test, index) => ({
    id: test.id,
    sort_order: index,
    preview_code: test.previewCode,
    match_text: test.match.text,
    message_en: test.match.messages.en,
    message_pt_br: test.match.messages["pt-BR"],
  }));
}

/** One `in (...)` list can blow a query string, so delete in bounded chunks. */
const PRUNE_CHUNK = 200;

/** Delete rows in `table` whose id is not in `keep`. Returns an error text, or null. */
async function prune(
  table:
    | "modules"
    | "topics"
    | "cards"
    | "hidden_tests"
    | "value_replacements"
    | "compile_fail_tests",
  keep: string[],
): Promise<string | null> {
  const service = createServiceClient();
  if (!service) return "service client unavailable";
  const { data, error } = await service.from(table).select("id");
  if (error || !Array.isArray(data)) return error?.message ?? "id read failed";
  const keepSet = new Set(keep);
  const removed = data
    .map((row) => (isRecord(row) ? row.id : null))
    .filter((id): id is string => typeof id === "string" && !keepSet.has(id));
  for (let start = 0; start < removed.length; start += PRUNE_CHUNK) {
    const chunk = removed.slice(start, start + PRUNE_CHUNK);
    const { error: deleteError } = await service.from(table).delete().in("id", chunk);
    if (deleteError) return deleteError.message;
  }
  return null;
}

async function writeCurriculum(
  modules: CurriculumModule[],
  compileFailTests: CompileFailTest[],
): Promise<{ error: string | null }> {
  const service = createServiceClient();
  if (!service) return { error: "service client unavailable" };

  // The prune step deletes every row whose id is not in the payload. An empty
  // module list would therefore wipe the whole shared curriculum, so refuse it
  // here as the last line of defense behind the action's rule check.
  if (modules.length === 0) return { error: "refused to write an empty curriculum" };

  // Parents before children for the upserts. `theory_cards` and `exercises` key
  // on `card_id`, not `id`, so each step names its own conflict target.
  const upserts: {
    table: string;
    onConflict: string;
    rows: Record<string, unknown>[];
  }[] = [
    { table: "modules", onConflict: "id", rows: moduleRows(modules) },
    { table: "topics", onConflict: "id", rows: topicRows(modules) },
    { table: "cards", onConflict: "id", rows: cardRows(modules) },
    { table: "theory_cards", onConflict: "card_id", rows: theoryRows(modules) },
    { table: "exercises", onConflict: "card_id", rows: exerciseRows(modules) },
    { table: "hidden_tests", onConflict: "id", rows: hiddenTestRows(modules) },
    { table: "value_replacements", onConflict: "id", rows: replacementRows(modules) },
    {
      table: "compile_fail_tests",
      onConflict: "id",
      rows: compileFailRows(compileFailTests),
    },
  ];
  for (const step of upserts) {
    if (step.rows.length === 0) continue;
    const { error } = await service
      .from(step.table)
      .upsert(step.rows, { onConflict: step.onConflict });
    if (error) return { error: `${step.table}: ${error.message}` };
  }

  // Children before parents for the prunes. Deleting a card cascades to its
  // theory/exercise row and its hidden tests; a topic cascades to its cards; a
  // module cascades to its topics. Removed hidden tests and value replacements
  // under a kept card are pruned on their own.
  const prunes: {
    table: "value_replacements" | "hidden_tests" | "cards" | "topics" | "modules";
    keep: string[];
  }[] = [
    {
      table: "value_replacements",
      keep: replacementRows(modules).map((row) => row.id),
    },
    { table: "hidden_tests", keep: hiddenTestRows(modules).map((row) => row.id) },
    { table: "cards", keep: cardRows(modules).map((row) => row.id) },
    { table: "topics", keep: topicRows(modules).map((row) => row.id) },
    { table: "modules", keep: modules.map((mod) => mod.id) },
  ];
  for (const step of prunes) {
    const error = await prune(step.table, step.keep);
    if (error) return { error: `${step.table} prune: ${error}` };
  }
  const compileError = await prune(
    "compile_fail_tests",
    compileFailRows(compileFailTests).map((row) => row.id),
  );
  if (compileError) return { error: `compile_fail_tests prune: ${compileError}` };

  return { error: null };
}

/** Read the saved compile-fail list so a module-only save does not wipe it. */
async function readCompileFailTests(): Promise<CompileFailTest[] | null> {
  const service = createServiceClient();
  if (!service) return null;
  const { data, error } = await service
    .from("compile_fail_tests")
    .select("id, sort_order, preview_code, match_text, message_en, message_pt_br");
  if (error || !Array.isArray(data)) return null;
  return data.map((row) => {
    const record: Record<string, unknown> = isRecord(row) ? row : {};
    const id = String(record.id ?? "");
    return {
      id,
      previewCode: typeof record.preview_code === "string" ? record.preview_code : "",
      match: {
        id,
        text: typeof record.match_text === "string" ? record.match_text : "",
        messages: {
          en: typeof record.message_en === "string" ? record.message_en : "",
          "pt-BR": typeof record.message_pt_br === "string" ? record.message_pt_br : "",
        },
      },
    } satisfies CompileFailTest;
  });
}

/**
 * Persist the builder payload. Caller must be the owner.
 * `compileFailTests` is null when only the module tree changed, so the saved
 * compile-fail list is read back and left alone.
 */
export async function saveOwnerCurriculum(
  modules: CurriculumModule[],
  compileFailTests: CompileFailTest[] | null,
): Promise<CurriculumWriteResult> {
  const who = await owner();
  if (!who) return { ok: false };

  const compile = compileFailTests ?? (await readCompileFailTests());
  if (!compile) {
    await logError({
      source: "saveOwnerCurriculum",
      message: "compile-fail list could not be read",
      user: who,
    });
    return { ok: false };
  }

  const { error } = await writeCurriculum(modules, compile);
  if (error) {
    await logError({ source: "saveOwnerCurriculum", message: error, user: who });
    return { ok: false };
  }
  return { ok: true };
}
