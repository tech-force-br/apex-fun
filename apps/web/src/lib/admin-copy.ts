import type { Locale } from "@/lib/locale";
import type { SaveIssue } from "@/lib/curriculum-store";

export const adminCopy: Record<
  Locale,
  {
    title: string;
    intro: string;
    saved: string;
    saving: string;
    saveFailed: string;
    save: string;
    remove: string;
    discardConfirm: string;
    removeConfirm: string;
    addModule: string;
    addTopic: string;
    addTheory: string;
    addExercise: string;
    newModule: string;
    newTopic: string;
    newTheory: string;
    newExercise: string;
    modules: string;
    topics: string;
    cards: string;
    emptyModules: string;
    emptyTopics: string;
    emptyCards: string;
    pickItem: string;
    nameEn: string;
    namePt: string;
    status: string;
    statusOpen: string;
    statusLater: string;
    bodyEn: string;
    bodyPt: string;
    bold: string;
    italic: string;
    underline: string;
    bullets: string;
    imageRejected: string;
    sampleApex: string;
    promptEn: string;
    promptPt: string;
    hiddenTests: string;
    addTest: string;
    testN: (n: number) => string;
    compileFailTests: string;
    compileFailIntro: string;
    compileFailEmpty: string;
    addCompileFail: string;
    compileFailN: (n: number) => string;
    checkApex: string;
    replacements: string;
    replacementVariable: string;
    replacementValue: string;
    addReplacement: string;
    clearReplacement: string;
    compileMatch: string;
    compileMatchHelp: string;
    testMessageEn: string;
    testMessagePt: string;
    preview: string;
    previewCode: string;
    previewRun: string;
    previewChecking: string;
    log: string;
    moveUp: string;
    moveDown: string;
    theoryBadge: string;
    exerciseBadge: string;
    issue: (issue: SaveIssue) => string;
  }
> = {
  en: {
    title: "Content admin",
    intro:
      "Create and edit modules, topic folders, cards, and the shared compile-fail tests.",
    saved: "Saved.",
    saving: "Saving…",
    saveFailed: "The save did not reach the server. Your edits are still in this tab.",
    save: "Save",
    remove: "Remove",
    discardConfirm: "Discard unsaved changes?",
    removeConfirm: "Remove this item from the tab?",
    addModule: "Add module",
    addTopic: "Add topic",
    addTheory: "Add theory card",
    addExercise: "Add exercise card",
    newModule: "New module",
    newTopic: "New topic",
    newTheory: "New theory card",
    newExercise: "New exercise card",
    modules: "Modules",
    topics: "Topics",
    cards: "Cards",
    emptyModules: "No modules yet.",
    emptyTopics: "No topics in this module.",
    emptyCards: "No cards in this topic.",
    pickItem: "Pick an item in the tree, or add a module.",
    nameEn: "Name (English)",
    namePt: "Name (Portuguese)",
    status: "Map status",
    statusOpen: "Open",
    statusLater: "Coming later",
    bodyEn: "Theory body (English)",
    bodyPt: "Theory body (Portuguese)",
    bold: "Bold",
    italic: "Italic",
    underline: "Underline",
    bullets: "Bullets",
    imageRejected: "That image could not be pasted.",
    sampleApex: "Apex sample",
    promptEn: "Prompt (English)",
    promptPt: "Prompt (Portuguese)",
    hiddenTests: "Hidden tests",
    addTest: "Add hidden test",
    testN: (n) => `Hidden test ${n}`,
    compileFailTests: "Compile-fail tests",
    compileFailIntro:
      "Shared by every exercise. If the student's code compiles, these are skipped. If it does not compile, the student sees the first matching explanation.",
    compileFailEmpty:
      "No compile-fail tests yet. A compile error still shows the Apex error.",
    addCompileFail: "Add compile-fail test",
    compileFailN: (n) => `Compile-fail test ${n}`,
    checkApex: "Check Apex",
    replacements: "Value replacements",
    replacementVariable: "Variable",
    replacementValue: "New value",
    addReplacement: "Add replacement",
    clearReplacement: "Clear",
    compileMatch: "Compile-fail match text",
    compileMatchHelp:
      "Used when the student's code fails to compile. The Apex error must contain this text.",
    testMessageEn: "Error message (English)",
    testMessagePt: "Error message (Portuguese)",
    preview: "Preview",
    previewCode: "Sample student code",
    previewRun: "Run preview",
    previewChecking: "Checking…",
    log: "Log",
    moveUp: "Move up",
    moveDown: "Move down",
    theoryBadge: "Theory",
    exerciseBadge: "Exercise",
    issue: (issue) => {
      const n = (issue.testIndex ?? 0) + 1;
      switch (issue.code) {
        case "name_en":
          return "English name is required.";
        case "name_pt":
          return "Portuguese name is required.";
        case "body_en":
          return "English theory body is required.";
        case "body_pt":
          return "Portuguese theory body is required.";
        case "prompt_en":
          return "English prompt is required.";
        case "prompt_pt":
          return "Portuguese prompt is required.";
        case "need_hidden_test":
          return "Add at least one hidden test.";
        case "test_check":
          return `Hidden test ${n}: check Apex is required.`;
        case "test_message_en":
          return `Hidden test ${n}: English student message is required.`;
        case "test_message_pt":
          return `Hidden test ${n}: Portuguese student message is required.`;
        case "replacement_fields":
          return `Hidden test ${n}: each value replacement needs one variable name and a new value.`;
        case "replacement_duplicate":
          return `Hidden test ${n}: replace each variable only once.`;
        case "compile_match":
          return `Compile-fail test ${n}: match text is required.`;
        case "compile_message_en":
          return `Compile-fail test ${n}: English student message is required.`;
        case "compile_message_pt":
          return `Compile-fail test ${n}: Portuguese student message is required.`;
        case "missing":
          return "This item is no longer in the curriculum.";
      }
    },
  },
  "pt-BR": {
    title: "Admin de conteúdo",
    intro:
      "Crie e edite módulos, pastas de tópicos, cards e os testes de falha de compilação compartilhados.",
    saved: "Salvo.",
    saving: "Salvando…",
    saveFailed: "O salvamento não chegou ao servidor. Suas edições continuam nesta aba.",
    save: "Salvar",
    remove: "Remover",
    discardConfirm: "Descartar alterações não salvas?",
    removeConfirm: "Remover este item desta aba?",
    addModule: "Adicionar módulo",
    addTopic: "Adicionar tópico",
    addTheory: "Adicionar card de teoria",
    addExercise: "Adicionar card de exercício",
    newModule: "Novo módulo",
    newTopic: "Novo tópico",
    newTheory: "Novo card de teoria",
    newExercise: "Novo card de exercício",
    modules: "Módulos",
    topics: "Tópicos",
    cards: "Cards",
    emptyModules: "Ainda não há módulos.",
    emptyTopics: "Este módulo ainda não tem tópicos.",
    emptyCards: "Este tópico ainda não tem cards.",
    pickItem: "Escolha um item na árvore, ou adicione um módulo.",
    nameEn: "Nome (inglês)",
    namePt: "Nome (português)",
    status: "Status no mapa",
    statusOpen: "Aberto",
    statusLater: "Em breve",
    bodyEn: "Corpo da teoria (inglês)",
    bodyPt: "Corpo da teoria (português)",
    bold: "Negrito",
    italic: "Itálico",
    underline: "Sublinhado",
    bullets: "Marcadores",
    imageRejected: "Não foi possível colar essa imagem.",
    sampleApex: "Amostra Apex",
    promptEn: "Enunciado (inglês)",
    promptPt: "Enunciado (português)",
    hiddenTests: "Testes ocultos",
    addTest: "Adicionar teste oculto",
    testN: (n) => `Teste oculto ${n}`,
    compileFailTests: "Testes de falha de compilação",
    compileFailIntro:
      "Valem para todos os exercícios. Se o código do aluno compilar, eles são pulados. Se não compilar, o aluno vê a primeira explicação que combinar.",
    compileFailEmpty:
      "Ainda não há testes de falha de compilação. Um erro de compilação ainda mostra o erro do Apex.",
    addCompileFail: "Adicionar teste de falha de compilação",
    compileFailN: (n) => `Teste de falha de compilação ${n}`,
    checkApex: "Apex de verificação",
    replacements: "Trocas de valor",
    replacementVariable: "Variável",
    replacementValue: "Novo valor",
    addReplacement: "Adicionar troca",
    clearReplacement: "Limpar",
    compileMatch: "Texto da falha de compilação",
    compileMatchHelp:
      "Usado quando o código do aluno não compila. O erro do Apex precisa conter este texto.",
    testMessageEn: "Mensagem de erro (inglês)",
    testMessagePt: "Mensagem de erro (português)",
    preview: "Prévia",
    previewCode: "Código de exemplo do aluno",
    previewRun: "Rodar prévia",
    previewChecking: "Verificando…",
    log: "Log",
    moveUp: "Subir",
    moveDown: "Descer",
    theoryBadge: "Teoria",
    exerciseBadge: "Exercício",
    issue: (issue) => {
      const n = (issue.testIndex ?? 0) + 1;
      switch (issue.code) {
        case "name_en":
          return "O nome em inglês é obrigatório.";
        case "name_pt":
          return "O nome em português é obrigatório.";
        case "body_en":
          return "O corpo da teoria em inglês é obrigatório.";
        case "body_pt":
          return "O corpo da teoria em português é obrigatório.";
        case "prompt_en":
          return "O enunciado em inglês é obrigatório.";
        case "prompt_pt":
          return "O enunciado em português é obrigatório.";
        case "need_hidden_test":
          return "Adicione pelo menos um teste oculto.";
        case "test_check":
          return `Teste oculto ${n}: o Apex de verificação é obrigatório.`;
        case "test_message_en":
          return `Teste oculto ${n}: a mensagem em inglês é obrigatória.`;
        case "test_message_pt":
          return `Teste oculto ${n}: a mensagem em português é obrigatória.`;
        case "replacement_fields":
          return `Teste oculto ${n}: cada troca de valor precisa de um nome de variável e de um novo valor.`;
        case "replacement_duplicate":
          return `Teste oculto ${n}: troque cada variável só uma vez.`;
        case "compile_match":
          return `Teste de falha de compilação ${n}: o texto é obrigatório.`;
        case "compile_message_en":
          return `Teste de falha de compilação ${n}: a mensagem em inglês é obrigatória.`;
        case "compile_message_pt":
          return `Teste de falha de compilação ${n}: a mensagem em português é obrigatória.`;
        case "missing":
          return "Este item não está mais no currículo.";
      }
    },
  },
};
