import type { AssessmentData, UserState } from "@/types";
import { calcTotalScore } from "./scoring";

/**
 * Merges one toggled assessment into the latest cached state.
 *
 * It always works against the snapshot it is given (the live cache), never a
 * captured one: the Firestore listener may already have delivered a newer
 * state - a level-up or another toggle - and writing a whole stale map back
 * would roll the UI (roadmap status, grade gate, study material) back until
 * the next snapshot or a reload.
 */
export function mergeAssessmentIntoState(
  current: UserState,
  skillId: string,
  assessment: AssessmentData,
): UserState {
  const assessments = {
    ...current.assessments,
    [skillId]: { ...(current.assessments[skillId] ?? {}), ...assessment },
  };

  return {
    ...current,
    assessments,
    progress: { ...current.progress, totalScore: calcTotalScore(assessments) },
  };
}
