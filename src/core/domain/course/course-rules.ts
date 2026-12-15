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
 * the user's level; fall back to every track question at or below that level.
 * Questions above the user's level or from foreign tracks are never included.
 */
export function selectQuizPool<Q extends CourseQuestion>(input: SelectQuizPoolInput<Q>): Q[] {
  const { questions, userLevelOrder, trackId } = input;
  const completed = new Set(input.completedTopicIds);
  const allowed = questions.filter(
    (q) =>
      q.trackId === trackId &&
      (LEVEL_ORDER[q.level] ?? Number.MAX_SAFE_INTEGER) <= userLevelOrder,
  );
  const preferred = allowed.filter((q) => completed.has(q.topicId));
  return preferred.length > 0 ? preferred : allowed;
}
