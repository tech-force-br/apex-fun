import type { TopicListMeta } from "@/lib/curriculum";
import type { Locale } from "@/lib/locale";

function exerciseLine(count: number, one: string, many: string) {
  return count === 1 ? `1 ${one}` : `${count} ${many}`;
}

export function topicListLine(
  meta: TopicListMeta | undefined,
  copy: { theory: string; exercises: (count: number) => string },
) {
  if (!meta) return undefined;
  if (meta.kind === "theory") return copy.theory;
  const exercises = copy.exercises(meta.count);
  if (meta.kind === "exercises") return exercises;
  return `${copy.theory} + ${exercises}`;
}

export const studyCopy: Record<
  Locale,
  {
    title: string;
    open: string;
    comingLater: string;
    locked: string;
    theory: string;
    exercises: (count: number) => string;
    backToMap: string;
    topicsTitle: string;
    folder: string;
    exercise: string;
    continue: string;
    nextTopic: string;
    sample: string;
    editor: string;
    validate: string;
    validating: string;
    passed: string;
    log: string;
    topicProgress: string;
    topicCards: string;
    topicCardsDone: (percent: number) => string;
    moduleTopicsDone: (percent: number) => string;
    completed: string;
    modulePassedTitle: string;
    modulePassedBody: string;
    moduleRestartTitle: string;
    moduleRestartBody: string;
    moduleScore: (percent: number, clean: number, total: number) => string;
    moduleAttempt: (attempt: number) => string;
    moduleAttemptHint: string;
    moduleAttemptDoneHint: (attempt: number) => string;
    share: string;
    home: string;
    restart: string;
    close: string;
    loadFailed: string;
    errorTitle: string;
    errorBody: string;
    tryAgain: string;
    resetProgress: string;
    resetModule: string;
    completeModule: string;
    failModule: string;
  }
> = {
  en: {
    title: "Modules",
    open: "Open",
    comingLater: "Coming later",
    locked: "Locked",
    theory: "Theory",
    exercises: (count) => exerciseLine(count, "Exercise", "Exercises"),
    backToMap: "All modules",
    topicsTitle: "Topics",
    folder: "Folder",
    exercise: "Exercise",
    continue: "Continue",
    nextTopic: "Next topic",
    sample: "Sample",
    editor: "Apex editor",
    validate: "Validate",
    validating: "Checking…",
    passed: "Passed.",
    log: "Log",
    topicProgress: "Topic progress",
    topicCards: "Cards in this topic",
    topicCardsDone: (percent) => `${percent}% of cards done`,
    moduleTopicsDone: (percent) => `${percent}% of topics done`,
    completed: "Completed",
    modulePassedTitle: "You completed the module!",
    modulePassedBody: "Nice work! Keep going!",
    moduleRestartTitle: "Pass score not met!",
    moduleRestartBody:
      "Your exercise pass score is under 90%. A true exercise pass only counts when you pass on first try. To make sure that you nail the fundamentals, you must redo the entire module again. Don't give up! Students rarely pass on the first try!",
    moduleScore: (percent, clean, total) => `${percent}% · ${clean} of ${total}`,
    moduleAttempt: (attempt) => `Attempt ${attempt}`,
    moduleAttemptHint:
      "You did not reach 90% on a previous try, so this module restarted. This shows which attempt you are on.",
    moduleAttemptDoneHint: (attempt) =>
      `It took you ${attempt} attempts to complete this module.`,
    share: "Share",
    home: "Home",
    restart: "Restart",
    close: "Close",
    loadFailed: "The modules could not be loaded. Refresh and try again.",
    errorTitle: "Something went wrong",
    errorBody: "We could not save your progress. Please try again later.",
    tryAgain: "Try again",
    resetProgress: "Reset progress",
    resetModule: "Reset",
    completeModule: "Complete",
    failModule: "Fail",
  },
  "pt-BR": {
    title: "Módulos",
    open: "Aberto",
    comingLater: "Em breve",
    locked: "Bloqueado",
    theory: "Teoria",
    exercises: (count) => exerciseLine(count, "exercício", "exercícios"),
    backToMap: "Módulos",
    topicsTitle: "Tópicos",
    folder: "Pasta",
    exercise: "Exercício",
    continue: "Continuar",
    nextTopic: "Próximo tópico",
    sample: "Exemplo",
    editor: "Editor de Apex",
    validate: "Validar",
    validating: "Verificando…",
    passed: "Passou.",
    log: "Log",
    topicProgress: "Progresso do tópico",
    topicCards: "Cards deste tópico",
    topicCardsDone: (percent) => `${percent}% dos cards concluídos`,
    moduleTopicsDone: (percent) => `${percent}% dos tópicos concluídos`,
    completed: "Concluído",
    modulePassedTitle: "Você concluiu o módulo!",
    modulePassedBody: "Bom trabalho! Continue assim!",
    moduleRestartTitle: "Pontuação mínima não atingida!",
    moduleRestartBody:
      "Sua pontuação no exercício ficou abaixo de 90%. Um aproveitamento satisfatório só é considerado válido quando você é aprovado logo na primeira tentativa. Para garantir que você domine bem os fundamentos, é necessário refazer todo o módulo. Não desista! É raro que os alunos sejam aprovados logo na primeira tentativa!",
    moduleScore: (percent, clean, total) => `${percent}% · ${clean} de ${total}`,
    moduleAttempt: (attempt) => `Tentativa ${attempt}`,
    moduleAttemptHint:
      "Você não atingiu 90% em uma tentativa anterior, então este módulo reiniciou. Isto mostra em qual tentativa você está.",
    moduleAttemptDoneHint: (attempt) =>
      `Você levou ${attempt} tentativas para concluir este módulo.`,
    share: "Compartilhar",
    home: "Início",
    restart: "Reiniciar",
    close: "Fechar",
    loadFailed: "Não foi possível carregar os módulos. Atualize a página e tente de novo.",
    errorTitle: "Algo deu errado",
    errorBody: "Não conseguimos salvar seu progresso. Tente de novo mais tarde.",
    tryAgain: "Tentar de novo",
    resetProgress: "Reiniciar progresso",
    resetModule: "Reiniciar",
    completeModule: "Completar",
    failModule: "Reprovar",
  },
};
