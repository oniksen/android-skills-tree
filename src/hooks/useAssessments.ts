"use client";

import { useCallback, useState } from "react";
import { useServices } from "@/composition/services-context";
import { useFirebaseAuth } from "./useFirebaseAuth";
import { useUserState } from "./useUserState";
import { mergeAssessmentIntoState } from "@/core/domain/assessment-cache-merge";

import { useToast } from "@/shared/lib/toast-context";
import { isPermissionDenied } from "@/shared/lib/permission-denied";
import { updateCachedUserState } from "@/shared/lib/user-state-store";
import type { AssessmentData } from "@/types";

export interface CrystalAward {
  skillId: string;
  amount: number;
  id: number;
}

const EMPTY_ASSESSMENT_MAP: Record<string, AssessmentData> = {};

export function useAssessments() {
  const { commands } = useServices();
  const { uid, loading: authLoading } = useFirebaseAuth();
  const { state, loading: stateLoading } = useUserState();
  const toast = useToast();
  const showToast = toast.show;
  const [lastAwarded, setLastAwarded] = useState<CrystalAward | null>(null);

  const assessmentMap = state?.assessments ?? EMPTY_ASSESSMENT_MAP;

  const signedOut = !authLoading && !uid;
  const loading = signedOut ? false : stateLoading;

  const toggleSubtopic = useCallback(
    async (skillId: string, subtopicName: string) => {
      if (!uid) return null;

      try {
        // The toggle transaction already settles achievements, streak and
        // level-up, so this hook only mirrors the assessment into the live
        // cache. The merge runs against the latest snapshot: the listener may
        // already have delivered the level-up or another toggle, and a blind
        // overwrite would roll the roadmap and the grade gate back.
        const {
          nextSubtopics,
          newScore,
          awarded,
          justCompleted,
          completionChanged,
          levelUp,
        } = await commands.toggleSubtopic(uid, skillId, subtopicName);

        updateCachedUserState(uid, (current) =>
          mergeAssessmentIntoState(current, skillId, {
            score: newScore,
            subtopics: nextSubtopics,
          }),
        );

        if (awarded > 0) {
          setLastAwarded({ skillId, amount: awarded, id: Date.now() });
        }

        return { justCompleted, completionChanged, levelUp };
      } catch (error) {
        console.error("Error saving assessment:", error);
        if (isPermissionDenied(error)) {
          showToast("Требуется разрешение администратора.");
        }
        return null;
      }
    },
    [commands, uid, showToast],
  );

  return {
    assessmentMap: signedOut ? EMPTY_ASSESSMENT_MAP : assessmentMap,
    loading,
    toggleSubtopic,
    lastAwarded,
  };
}
