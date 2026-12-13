"use client";

import { useEffect, useState } from "react";
import type { Question } from "@/data/questions/types";
import { loadQuestions } from "./quiz-question-loader";

export { gradeLevelOrder } from "./quiz-question-loader";

/**
 * Keeps the question bank out of the initial client bundle: questions arrive
 * from dynamic imports after mount. `loading` is derived from the request
 * key so no state is set synchronously in the effect.
 */
export function useQuizQuestions(
  userLevelOrder: number,
  trackId: string,
): { questions: Question[]; loading: boolean } {
  const key = `${userLevelOrder}:${trackId}`;
  const [state, setState] = useState<{ key: string; questions: Question[] }>({
    key: "",
    questions: [],
  });

  useEffect(() => {
    let cancelled = false;
    void loadQuestions(userLevelOrder, trackId).then((loaded) => {
      if (!cancelled) setState({ key, questions: loaded });
    });
    return () => {
      cancelled = true;
    };
  }, [userLevelOrder, trackId, key]);

  const fresh = state.key === key;
  return { questions: fresh ? state.questions : [], loading: !fresh };
}
