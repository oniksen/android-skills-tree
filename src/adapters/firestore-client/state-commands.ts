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
import { calcSkillScore, calcTotalScore } from "@/core/domain/scoring";
import { computeAssessmentToggle } from "@/core/use-cases/compute-assessment-toggle";
import type { CurrencyData } from "@/types";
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
        const state = normalizeUserState(stateSnap.data());

        const assessment = (state.assessments?.[skillId] ?? {}) as {
          subtopics?: Record<string, boolean>;
        };
        const storedSubtopics =
          (assessment.subtopics as Record<string, boolean> | undefined) ?? {};
        const currency = state.currency ?? ({} as Partial<CurrencyData>);
        const balance = typeof currency.balance === "number" ? currency.balance : 0;
        const claimedSkills =
          currency.claimedSkills && typeof currency.claimedSkills === "object"
            ? (currency.claimedSkills as Record<string, string>)
            : {};
        const items =
          currency.items &&
          typeof currency.items === "object" &&
          !Array.isArray(currency.items)
            ? (currency.items as Record<string, number>)
            : {};

        const {
          nextSubtopics,
          nextValue,
          complete,
          justCompleted,
          completionChanged,
          awarded,
        } = computeAssessmentToggle({
          skillId,
          subtopicName,
          storedSubtopics,
          claimedSkills,
        });
        const newScore = calcSkillScore(skillId, nextSubtopics);

        let nextCurrency: CurrencyData | undefined;
        if (awarded > 0) {
          nextCurrency = {
            balance: balance + awarded,
            items,
            claimedSkills: { ...claimedSkills, [skillId]: new Date().toISOString() },
            updatedAt: serverTimestamp() as unknown as Date,
          };
        }

        const totalScore = calcTotalScore({
          ...(state.assessments ?? {}),
          [skillId]: { score: newScore, subtopics: nextSubtopics },
        } as Record<string, { subtopics?: Record<string, boolean> }>);

        const statePayload: Record<string, unknown> = {
          assessments: {
            [skillId]: {
              score: newScore,
              subtopics: nextSubtopics,
              updatedAt: serverTimestamp() as unknown as Date,
            },
          },
          progress: { totalScore },
        };
        if (awarded > 0 && nextCurrency) {
          statePayload.currency = nextCurrency;
        }
        tx.set(stateRef, statePayload, { merge: true });

        return {
          nextValue,
          nextSubtopics,
          newScore,
          complete,
          justCompleted,
          completionChanged,
          awarded,
          nextCurrency,
        };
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
    ) => Promise<AchievementAward[]>,
    checkAchievementsOnce: checkAchievementsOnce as (
      uid: string,
      preloadedMap?: AssessmentMap | Promise<AssessmentMap>,
    ) => Promise<AchievementAward[]>,
  };
}
