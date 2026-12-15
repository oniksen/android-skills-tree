"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useServices } from "@/composition/services-context";
import { useFirebaseAuth } from "./useFirebaseAuth";
import { useUserState } from "./useUserState";
import { calcTotalScore } from "@/core/domain/scoring";
import { getLocalDayString, isDayCovered } from "@/core/domain/streak";
import {
  ASSESSMENT_AWARD_TYPES,
  achievementKey,
  getAssessmentAwardKeys,
} from "@/core/domain/achievement-conditions";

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
        const {
          nextValue,
          nextSubtopics,
          newScore,
          awarded,
          justCompleted,
          completionChanged,
          nextCurrency,
        } = await commands.toggleSubtopic(uid, skillId, subtopicName);

        const nextMap = {
          ...mapRef.current,
          [skillId]: { score: newScore, subtopics: nextSubtopics },
        };
        mapRef.current = nextMap;

        const desiredKeys = getAssessmentAwardKeys(nextMap);
        const cached = state ? Object.values(state.achievements) : null;
        let shouldCheckAchievements = cached === null;
        if (!shouldCheckAchievements && cached) {
          const cachedKeys = new Set(
            cached
              .filter((a) => ASSESSMENT_AWARD_TYPES.has(a.type))
              .map((a) => achievementKey(a.type, a.metadata)),
          );
          shouldCheckAchievements =
            desiredKeys.size !== cachedKeys.size ||
            [...desiredKeys].some((key) => !cachedKeys.has(key));
        }

        if (shouldCheckAchievements) {
          void commands.checkAchievements(uid, nextMap).catch((error) => {
            console.error("Error syncing achievements:", error);
            if (isPermissionDenied(error)) {
              showToast("Для отслеживания прогресса обратитесь к администратору.");
            }
          });
        }

        if (awarded > 0) {
          setLastAwarded({ skillId, amount: awarded, id: Date.now() });
        }

        patchCachedUserState(uid, {
          assessments: nextMap,
          progress: { ...(state?.progress ?? {}), totalScore: calcTotalScore(nextMap) } as UserProgress,
          ...(awarded > 0 && nextCurrency ? { currency: { ...nextCurrency, updatedAt: new Date() } } : {}),
        });

        // The first lesson of the day changes the streak; the rest would only
        // re-read the same document, so skip the sync once today is counted.
        if (nextValue && !isDayCovered(state?.streak, getLocalDayString())) {
          void commands.syncStreak().then((res) => {
            if (res === null) return;
          }).catch((error) => {
            console.error("Error syncing streak:", error);
            if (isPermissionDenied(error)) {
              showToast("Для отслеживания прогресса обратитесь к администратору.");
            }
          });
        }

        return { justCompleted, completionChanged };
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
