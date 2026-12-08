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
};

export const emptyProgress: SavedProgress = {
  finished: [],
  reached: [],
  exercises: [],
};
