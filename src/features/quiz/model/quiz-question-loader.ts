import type { QuizGrade, QuizQuestion } from "@/data/quiz-questions/types";

export const gradeLevelOrder: Record<QuizGrade, number> = {
  junior: 1,
  middle: 2,
  senior: 3,
};

const gradeLoaders: Record<QuizGrade, () => Promise<QuizQuestion[]>> = {
  junior: () => import("@/data/quiz-questions/junior").then((m) => m.juniorQuizQuestions),
  middle: () => import("@/data/quiz-questions/middle").then((m) => m.middleQuizQuestions),
  senior: () => import("@/data/quiz-questions/senior").then((m) => m.seniorQuizQuestions),
};

/** Loads only the question sets available to the given grade. */
export async function loadQuizQuestions(userLevelOrder: number): Promise<QuizQuestion[]> {
  const grades = (Object.keys(gradeLevelOrder) as QuizGrade[]).filter(
    (grade) => gradeLevelOrder[grade] <= userLevelOrder,
  );
  const parts = await Promise.all(
    grades.map((grade) => gradeLoaders[grade]()),
  );
  return parts.flat();
}
