"use client";

import { db } from "@/lib/firebase";
import { doc, runTransaction, serverTimestamp, setDoc } from "firebase/firestore";
import { userStatePath } from "@/adapters/firestore-client/paths";
import {
  ensureUserState,
  normalizeUserState,
} from "@/adapters/firestore-client/state";
import { buyItem } from "@/adapters/firestore-client/currency-commands";
import {
  applyAutoFreezesOnce,
  syncStreak,
} from "@/adapters/firestore-client/streak-commands";
import { recordWrite } from "@/shared/lib/firestore-metrics";
import { getLocalDayString } from "@/core/domain/streak";
import { computeLessonToggle } from "@/core/use-cases/compute-lesson-toggle";
import { levels } from "@/data/levels";
import { categories } from "@/data/categories";
import { skills } from "@/data/skills";
import {
  backfillTotalScore,
  checkAchievements,
  checkAchievementsOnce,
  checkLevelUp,
  readAssessmentMap,
  toggleProjectCompletion,
} from "@/adapters/firestore-client/achievement-commands";
import type {
  AssessmentMap,
  AchievementAward,
} from "@/core/domain/achievement-conditions";
import type { UserState } from "@/types";
import type { StateCommands, ToggleSubtopicResult } from "@/ports/state-commands";

export function createStateCommands(): StateCommands {
  return {
    async ensure(uid) {
      await ensureUserState(uid);
    },

    async patchProgress(uid, patch) {
      await ensureUserState(uid);
      await setDoc(
        doc(db, ...userStatePath(uid)),
        { progress: patch },
        { merge: true },
      );
      recordWrite("patchProgress", 1);
    },

    async patchSettings(uid, settings) {
      await ensureUserState(uid);
      await setDoc(
        doc(db, ...userStatePath(uid)),
        { settings },
        { merge: true },
      );
      recordWrite("patchSettings", 1);
    },

    async toggleSubtopic(uid, skillId, subtopicName): Promise<ToggleSubtopicResult> {
      await ensureUserState(uid);
      const stateRef = doc(db, ...userStatePath(uid));

      const result = await runTransaction(db, async (tx) => {
        const stateSnap = await tx.get(stateRef);
        const state = normalizeUserState(
          typeof stateSnap?.data === "function" ? stateSnap.data() : undefined,
        );

        // One snapshot in, one merged write out: assessment, XP, crystals,
        // streak, level-up and achievements are all settled here instead of
        // in follow-up transactions.
        const plan = computeLessonToggle({
          state,
          skillId,
          subtopicName,
          today: getLocalDayString(),
          levels,
          categories,
          skills,
        });

        const achievements = { ...plan.state.achievements };
        for (const key of plan.addedAchievementKeys) {
          achievements[key] = {
            ...achievements[key],
            achievedAt: serverTimestamp() as unknown as Date,
          };
        }

        const statePayload: Record<string, unknown> = {
          assessments: {
            [skillId]: {
              ...plan.state.assessments[skillId],
              updatedAt: serverTimestamp() as unknown as Date,
            },
          },
          progress: plan.state.progress,
          achievements,
        };
        if (plan.streakChanged) {
          statePayload.streak = {
            ...plan.state.streak,
            updatedAt: serverTimestamp() as unknown as Date,
          };
        }
        if (plan.result.nextCurrency) {
          statePayload.currency = {
            ...plan.result.nextCurrency,
            updatedAt: serverTimestamp() as unknown as Date,
          };
        }

        tx.set(stateRef, statePayload, { merge: true });
        return plan.result;
      });

      recordWrite("toggleSubtopic", 1);
      return result;
    },

    buyItem,
    toggleProjectCompletion,
    checkLevelUp,
    syncStreak,
    applyAutoFreezesOnce,
    readAssessmentMap,
    backfillTotalScore,
    checkAchievements: checkAchievements as (
      uid: string,
      preloadedMap?: AssessmentMap | Promise<AssessmentMap>,
      preloadedState?: UserState,
    ) => Promise<AchievementAward[]>,
    checkAchievementsOnce: checkAchievementsOnce as (
      uid: string,
      preloadedMap?: AssessmentMap | Promise<AssessmentMap>,
    ) => Promise<AchievementAward[]>,
  };
}
