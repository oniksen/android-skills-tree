import type { CourseQuestion } from "./types";

const LEVEL_ORDER: Record<string, number> = { junior: 1, middle: 2, senior: 3 };

export interface SelectQuizPoolInput<Q extends CourseQuestion> {
  questions: readonly Q[];
  userLevelOrder: number;
  trackId: string;
  completedTopicIds: Iterable<string>;
}

/**
 * Track-scoped quiz pool: prefer questions from completed topics at or below
 * the user's level; fall back to every question of the track when that
 * preferred pool is empty. Foreign-track questions are never included.
 */
export function selectQuizPool<Q extends CourseQuestion>(input: SelectQuizPoolInput<Q>): Q[] {
  const { questions, userLevelOrder, trackId } = input;
  const completed = new Set(input.completedTopicIds);
  const preferred = questions.filter(
    (q) =>
      q.trackId === trackId &&
      (LEVEL_ORDER[q.level] ?? Number.MAX_SAFE_INTEGER) <= userLevelOrder &&
      completed.has(q.topicId),
  );
  if (preferred.length > 0) return preferred;
  return questions.filter((q) => q.trackId === trackId);
}
