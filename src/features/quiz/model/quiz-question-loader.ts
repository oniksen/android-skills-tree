import type { Question } from "@/data/questions/types";
import { levels } from "@/data/levels";

export const QUESTION_LEVELS = ["junior", "middle", "senior"] as const;
export type QuestionLevel = (typeof QUESTION_LEVELS)[number];

export const gradeLevelOrder: Record<QuestionLevel, number> = {
  junior: 1,
  middle: 2,
  senior: 3,
};

export function questionLevelOrder(level: string): number {
  return gradeLevelOrder[level as QuestionLevel] ?? 99;
}

const levelLoaders: Record<QuestionLevel, () => Promise<Question[]>> = {
  junior: () => import("@/data/questions/junior").then((m) => m.juniorQuestions),
  middle: () => import("@/data/questions/middle").then((m) => m.middleQuestions),
  senior: () => import("@/data/questions/senior").then((m) => m.seniorQuestions),
};

/** Loads the question bank levels available to the user, scoped to one track. */
export async function loadQuestions(
  userLevelOrder: number,
  trackId: string,
): Promise<Question[]> {
  const available = QUESTION_LEVELS.filter(
    (level) => gradeLevelOrder[level] <= userLevelOrder,
  );
  const parts = await Promise.all(available.map((level) => levelLoaders[level]()));
  return parts.flat().filter((q) => q.trackId === trackId);
}

/** Track of a catalog level id (core levels default to android). */
export function getTrackIdForLevel(levelId: string): string {
  return levels.find((l) => l.id === levelId)?.directionId ?? "android";
}

export interface QuizPoolOptions {
  userLevelOrder: number;
  trackId: string;
  completedTopicIds: Set<string>;
}

/**
 * Track/level/completed-topic filter. Returns an empty pool rather than
 * foreign-track questions; callers fall back to the full track pool.
 */
export function filterQuizPool(questions: Question[], options: QuizPoolOptions): Question[] {
  const { userLevelOrder, trackId, completedTopicIds } = options;
  return questions.filter(
    (q) =>
      questionLevelOrder(q.level) <= userLevelOrder &&
      q.trackId === trackId &&
      completedTopicIds.has(q.topicId),
  );
}
