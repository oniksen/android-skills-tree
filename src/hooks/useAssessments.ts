"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useServices } from "@/composition/services-context";
import { useFirebaseAuth } from "./useFirebaseAuth";
import { useUserState } from "./useUserState";
import { calcTotalScore } from "@/core/domain/scoring";

import { useToast } from "@/shared/lib/toast-context";
import { isPermissionDenied } from "@/shared/lib/permission-denied";
import { patchCachedUserState } from "@/shared/lib/user-state-store";
import type { AssessmentData, UserProgress } from "@/types";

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
  const mapRef = useRef<Record<string, AssessmentData>>(EMPTY_ASSESSMENT_MAP);

  const assessmentMap = state?.assessments ?? EMPTY_ASSESSMENT_MAP;

  useEffect(() => {
    if (state?.assessments) mapRef.current = state.assessments;
  }, [state?.assessments]);

  const signedOut = !authLoading && !uid;
  const loading = signedOut ? false : stateLoading;

  const toggleSubtopic = useCallback(
    async (skillId: string, subtopicName: string) => {
      if (!uid) return null;

      try {
        // The toggle transaction already settles achievements, streak and
        // level-up, so this hook only mirrors the result into the live cache.
        const {
          nextSubtopics,
          newScore,
          awarded,
          justCompleted,
          completionChanged,
          nextCurrency,
          levelUp,
        } = await commands.toggleSubtopic(uid, skillId, subtopicName);

        const nextMap = {
          ...mapRef.current,
          [skillId]: { score: newScore, subtopics: nextSubtopics },
        };
        mapRef.current = nextMap;

        if (awarded > 0) {
          setLastAwarded({ skillId, amount: awarded, id: Date.now() });
        }

        patchCachedUserState(uid, {
          assessments: nextMap,
          progress: { ...(state?.progress ?? {}), totalScore: calcTotalScore(nextMap) } as UserProgress,
          ...(awarded > 0 && nextCurrency ? { currency: { ...nextCurrency, updatedAt: new Date() } } : {}),
        });

        return { justCompleted, completionChanged, levelUp };
      } catch (error) {
        console.error("Error saving assessment:", error);
        if (isPermissionDenied(error)) {
          showToast("Для отслеживания прогресса обратитесь к администратору.");
        }
        return null;
      }
    },
    [commands, uid, showToast, state],
  );

  return {
    assessmentMap: signedOut ? EMPTY_ASSESSMENT_MAP : assessmentMap,
    loading,
    toggleSubtopic,
    lastAwarded,
  };
}
