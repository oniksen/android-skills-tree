import type { Question } from "@/data/questions/types";

export interface QuizSelection {
  key: string;
  question: Question;
}

/** Identity of the active level/track pool; changes invalidate the selection. */
export function quizPoolKey(levelId: string, trackId: string): string {
  return `${levelId}:${trackId}`;
}

/** Returns the selected question only while it belongs to the active pool. */
export function activeQuizQuestion(selection: QuizSelection | null, poolKey: string): Question | null {
  return selection?.key === poolKey ? selection.question : null;
}
