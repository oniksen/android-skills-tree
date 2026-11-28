"use client";

import { useEffect, useState } from "react";
import type { QuizQuestion } from "@/data/quiz-questions/types";
import { loadQuizQuestions } from "./quiz-question-loader";

export { gradeLevelOrder } from "./quiz-question-loader";

/**
 * Keeps ~500 KB of static question data out of the initial client bundle:
 * questions arrive from dynamic imports after mount.
 */
export function useQuizQuestions(userLevelOrder: number): QuizQuestion[] {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);

  useEffect(() => {
    let cancelled = false;
    void loadQuizQuestions(userLevelOrder).then((loaded) => {
      if (!cancelled) setQuestions(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [userLevelOrder]);

  return questions;
}
