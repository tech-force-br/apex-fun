/** One scored exercise row, as the study page shows it. */
export type SavedExercise = {
  cardId: string;
  passed: boolean;
  firstRunClean: boolean;
  passingCode: string | null;
};

/** Account progress loaded for the signed-in student. */
export type SavedProgress = {
  finished: string[];
  reached: { topicId: string; index: number }[];
  exercises: SavedExercise[];
  /** Which attempt of each module the student is on. A module with no entry is attempt 1. */
  moduleAttempts: { moduleId: string; attempt: number }[];
};

export const emptyProgress: SavedProgress = {
  finished: [],
  reached: [],
  exercises: [],
  moduleAttempts: [],
};
