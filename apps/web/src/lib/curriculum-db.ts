import type {
  CompileFailTest,
  CurriculumModule,
  HiddenTest,
  ModuleStatus,
} from "@/lib/curriculum";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

const STUDENT_CURRICULUM = `
  id,
  name_en,
  name_pt_br,
  sort_order,
  status,
  topics (
    id,
    name_en,
    name_pt_br,
    sort_order,
    cards (
      id,
      card_type,
      sort_order,
      theory_cards (
        body_en,
        body_pt_br,
        sample_apex
      ),
      exercises (
        prompt_en,
        prompt_pt_br
      )
    )
  )
`;

const OWNER_CURRICULUM = `
  id,
  name_en,
  name_pt_br,
  sort_order,
  status,
  topics (
    id,
    name_en,
    name_pt_br,
    sort_order,
    cards (
      id,
      card_type,
      sort_order,
      theory_cards (
        body_en,
        body_pt_br,
        sample_apex
      ),
      exercises (
        prompt_en,
        prompt_pt_br,
        hidden_tests (
          id,
          sort_order,
          check_apex,
          message_en,
          message_pt_br,
          preview_code,
          value_replacements (
            id,
            sort_order,
            variable_name,
            apex_value
          )
        )
      )
    )
  )
`;

const SCORED_EXERCISE = `
  card_id,
  hidden_tests (
    id,
    sort_order,
    check_apex,
    message_en,
    message_pt_br,
    preview_code,
    value_replacements (
      id,
      sort_order,
      variable_name,
      apex_value
    )
  )
`;

export type ScoredExercise = {
  hiddenTests: HiddenTest[];
  compileFailTests: CompileFailTest[];
};

export type ScoredExerciseResult =
  | { ok: true; exercise: ScoredExercise }
  | { ok: false; reason: "missing" | "unavailable" };

function isRecord(value: unknown): value is Record<string, unknown> {
  return value != null && typeof value === "object" && !Array.isArray(value);
}

function text(value: unknown) {
  return typeof value === "string" ? value : null;
}

function whole(value: unknown) {
  return typeof value === "number" && Number.isInteger(value) ? value : null;
}

/** A to-one embed is an object. A to-many embed is an array. */
function embedded(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (isRecord(value)) return [value];
  return [];
}

function byOrder(a: { sortOrder: number; id: string }, b: { sortOrder: number; id: string }) {
  return a.sortOrder - b.sortOrder || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

function names(row: Record<string, unknown>) {
  const en = text(row.name_en);
  const pt = text(row.name_pt_br);
  if (en == null || pt == null) return null;
  return { en, "pt-BR": pt };
}

function moduleStatus(value: unknown): ModuleStatus | null {
  if (value === "open" || value === "coming_later") return value;
  return null;
}

function theoryCard(row: Record<string, unknown>) {
  const id = text(row.id);
  const sortOrder = whole(row.sort_order);
  const theory = embedded(row.theory_cards)[0];
  if (!id || sortOrder == null || !isRecord(theory)) return null;
  const en = text(theory.body_en);
  const pt = text(theory.body_pt_br);
  const sampleApex = text(theory.sample_apex);
  if (en == null || pt == null || sampleApex == null) return null;
  return {
    sortOrder,
    id,
    card: {
      id,
      type: "theory" as const,
      bodies: { en, "pt-BR": pt },
      sampleApex,
    },
  };
}

function exerciseCard(row: Record<string, unknown>, includeChecks: boolean) {
  const id = text(row.id);
  const sortOrder = whole(row.sort_order);
  const exercise = embedded(row.exercises)[0];
  if (!id || sortOrder == null || !isRecord(exercise)) return null;
  const en = text(exercise.prompt_en);
  const pt = text(exercise.prompt_pt_br);
  if (en == null || pt == null) return null;
  const hiddenTests = includeChecks
    ? embedded(exercise.hidden_tests)
        .map(readHiddenTest)
        .filter((item) => item != null)
        .sort(byOrder)
        .map((item) => item.test)
    : [];
  return {
    sortOrder,
    id,
    card: {
      id,
      type: "exercise" as const,
      prompts: { en, "pt-BR": pt },
      hiddenTests,
    },
  };
}

function readCard(value: unknown, includeChecks: boolean) {
  if (!isRecord(value)) return null;
  if (value.card_type === "theory") return theoryCard(value);
  if (value.card_type === "exercise") return exerciseCard(value, includeChecks);
  return null;
}

function readTopic(value: unknown, includeChecks: boolean) {
  if (!isRecord(value)) return null;
  const id = text(value.id);
  const sortOrder = whole(value.sort_order);
  const topicNames = names(value);
  if (!id || sortOrder == null || !topicNames) return null;
  const cards = embedded(value.cards)
    .map((card) => readCard(card, includeChecks))
    .filter((card) => card != null)
    .sort(byOrder)
    .map((card) => card.card);
  return { sortOrder, id, topic: { id, names: topicNames, cards } };
}

function readModule(
  value: unknown,
  includeChecks: boolean,
): { sortOrder: number; id: string; module: CurriculumModule } | null {
  if (!isRecord(value)) return null;
  const id = text(value.id);
  const sortOrder = whole(value.sort_order);
  const status = moduleStatus(value.status);
  const moduleNames = names(value);
  if (!id || sortOrder == null || !status || !moduleNames) return null;
  const topics = embedded(value.topics)
    .map((topic) => readTopic(topic, includeChecks))
    .filter((topic) => topic != null)
    .sort(byOrder)
    .map((topic) => topic.topic);
  return {
    sortOrder,
    id,
    module: { id, names: moduleNames, status, topics },
  };
}

function readModules(data: unknown[], includeChecks: boolean) {
  return data
    .map((item) => readModule(item, includeChecks))
    .filter((item) => item != null)
    .sort(byOrder)
    .map((item) => item.module);
}

/** Modules, topics, and cards for a signed-in student. Checks stay out of this payload. */
export async function loadStudyCurriculum(): Promise<
  { ok: true; modules: CurriculumModule[] } | { ok: false }
> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("modules").select(STUDENT_CURRICULUM);
    if (error || !Array.isArray(data)) return { ok: false };
    return { ok: true, modules: readModules(data, false) };
  } catch {
    return { ok: false };
  }
}

/** Owner builder load. Checks are included. Row level security still hides them from a student. */
export async function loadOwnerCurriculum(): Promise<
  | { ok: true; modules: CurriculumModule[]; compileFailTests: CompileFailTest[] }
  | { ok: false }
> {
  try {
    const supabase = await createClient();
    const [modulesResult, compileResult] = await Promise.all([
      supabase.from("modules").select(OWNER_CURRICULUM),
      supabase
        .from("compile_fail_tests")
        .select("id, sort_order, preview_code, match_text, message_en, message_pt_br"),
    ]);
    if (
      modulesResult.error ||
      compileResult.error ||
      !Array.isArray(modulesResult.data)
    ) {
      return { ok: false };
    }
    const compileFailTests = embedded(compileResult.data)
      .map(readCompileFail)
      .filter((item) => item != null)
      .sort(byOrder)
      .map((item) => item.test);
    return { ok: true, modules: readModules(modulesResult.data, true), compileFailTests };
  } catch {
    return { ok: false };
  }
}

function readReplacement(value: unknown) {
  if (!isRecord(value)) return null;
  const id = text(value.id);
  const sortOrder = whole(value.sort_order);
  const name = text(value.variable_name);
  const next = text(value.apex_value);
  if (!id || sortOrder == null || name == null || next == null) return null;
  return { sortOrder, id, replacement: { id, name, value: next } };
}

function readHiddenTest(value: unknown) {
  if (!isRecord(value)) return null;
  const id = text(value.id);
  const sortOrder = whole(value.sort_order);
  const checkApex = text(value.check_apex);
  const en = text(value.message_en);
  const pt = text(value.message_pt_br);
  const previewCode = text(value.preview_code);
  if (!id || sortOrder == null || checkApex == null || en == null || pt == null || previewCode == null) {
    return null;
  }
  const replacements = embedded(value.value_replacements)
    .map(readReplacement)
    .filter((item) => item != null)
    .sort(byOrder)
    .map((item) => item.replacement);
  return {
    sortOrder,
    id,
    test: {
      id,
      checkApex,
      messages: { en, "pt-BR": pt },
      previewCode,
      replacements,
    },
  };
}

function readCompileFail(value: unknown) {
  if (!isRecord(value)) return null;
  const id = text(value.id);
  const sortOrder = whole(value.sort_order);
  const previewCode = text(value.preview_code);
  const matchText = text(value.match_text);
  const en = text(value.message_en);
  const pt = text(value.message_pt_br);
  if (!id || sortOrder == null || previewCode == null || matchText == null || en == null || pt == null) {
    return null;
  }
  return {
    sortOrder,
    id,
    test: {
      id,
      previewCode,
      match: {
        id,
        text: matchText,
        messages: { en, "pt-BR": pt },
      },
    } satisfies CompileFailTest,
  };
}

/** Exercise checks for the scoring action. Uses the service-role key. */
export async function loadScoredExercise(cardId: string): Promise<ScoredExerciseResult> {
  const supabase = createServiceClient();
  if (!supabase) return { ok: false, reason: "unavailable" };

  const [{ data: exercise, error: exerciseError }, { data: compileRows, error: compileError }] =
    await Promise.all([
      supabase.from("exercises").select(SCORED_EXERCISE).eq("card_id", cardId).maybeSingle(),
      supabase.from("compile_fail_tests").select(
        "id, sort_order, preview_code, match_text, message_en, message_pt_br",
      ),
    ]);

  if (exerciseError || compileError) return { ok: false, reason: "unavailable" };
  if (!exercise) return { ok: false, reason: "missing" };

  const exerciseRow = exercise as unknown;
  if (!isRecord(exerciseRow)) return { ok: false, reason: "unavailable" };
  const hiddenTests = embedded(exerciseRow.hidden_tests)
    .map(readHiddenTest)
    .filter((item) => item != null)
    .sort(byOrder)
    .map((item) => item.test);
  const compileFailTests = embedded(compileRows)
    .map(readCompileFail)
    .filter((item) => item != null)
    .sort(byOrder)
    .map((item) => item.test);

  return { ok: true, exercise: { hiddenTests, compileFailTests } };
}
