"use client";

import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { categories } from "@/data/categories";
import { levels } from "@/data/levels";
import { skills } from "@/data/skills";
import { calcTotalScore } from "@/core/domain/scoring";
import {
  evaluateAchievements,
  type AchievementAward,
  type AssessmentMap,
} from "@/core/domain/achievement-conditions";
import { checkLevelUpEligibility } from "@/core/use-cases/check-level-up";
import { syncStreak } from "@/adapters/firestore-client/streak-commands";
import { userStatePath } from "@/adapters/firestore-client/paths";
import {
  ensureUserState,
  readUserState,
} from "@/adapters/firestore-client/state";
import {
  updateUserProgress,
  reconcileAchievements,
} from "@/adapters/firestore-client/state-queries";
import { patchCachedUserState, userStateStore } from "@/shared/lib/user-state-store";
import { runExclusive } from "@/shared/lib/user-state-lock";
import type { UserState } from "@/types";

function getUid(): string {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");
  return user.uid;
}

export async function readAssessmentMap(
  uid: string,
): Promise<Record<string, { score: number; subtopics?: Record<string, boolean> }>> {
  // The live listener keeps this snapshot current; no need to re-read it.
  const state = await readUserState(uid, { preferCache: true });
  const map: Record<string, { score: number; subtopics?: Record<string, boolean> }> = {};
  if (state?.assessments) {
    for (const [id, data] of Object.entries(state.assessments)) {
      map[id] = { score: data.score ?? 0, subtopics: data.subtopics };
    }
  }
  return map;
}

type PreloadedAssessments = AssessmentMap | Promise<AssessmentMap>;

export async function backfillTotalScore(
  uid: string,
  preloadedMap?: PreloadedAssessments,
): Promise<number> {
  const state = await readUserState(uid, { preferCache: true });
  const resolvedPreloaded = preloadedMap ? await preloadedMap : null;
  const assessmentMap = (resolvedPreloaded ?? state?.assessments ?? {}) as AssessmentMap;
  const totalScore = calcTotalScore(assessmentMap);
  const stored = state?.progress?.totalScore ?? 0;
  if (stored === totalScore) return totalScore;

  await updateUserProgress(uid, { totalScore });
  return totalScore;
}

export async function checkAchievements(
  uid: string,
  preloadedMap?: PreloadedAssessments,
  preloadedState?: UserState,
): Promise<AchievementAward[]> {
  return runExclusive(uid, async () => {
    const state =
      preloadedState ?? (await readUserState(uid, { preferCache: true }));
    const resolvedPreloaded = preloadedMap ? await preloadedMap : null;
    const assessmentMap = (resolvedPreloaded ?? state?.assessments ?? {}) as AssessmentMap;

    const awards = evaluateAchievements({
      assessmentMap,
      longestStreak: state?.streak?.longestStreak ?? 0,
      unlockedLevelIds:
        state?.progress?.unlockedLevelIds ?? [state?.progress?.currentLevelId ?? "junior"],
    });

    await reconcileAchievements(uid, awards, state ?? undefined);
    return awards;
  });
}

const achievementsSynced = new Set<string>();

export async function checkAchievementsOnce(
  uid: string,
  preloadedMap?: PreloadedAssessments,
): Promise<AchievementAward[]> {
  if (achievementsSynced.has(uid)) return [];
  achievementsSynced.add(uid);
  try {
    return await checkAchievements(uid, preloadedMap);
  } catch (error) {
    achievementsSynced.delete(uid);
    throw error;
  }
}

export async function checkLevelUp() {
  const uid = getUid();
  const state = await readUserState(uid);
  const decision = checkLevelUpEligibility({ state, levels, categories, skills });
  if (!decision) return null;

  const { nextLevel, totalScore } = decision;
  const unlockedIds = [
    ...(state?.progress?.unlockedLevelIds ?? []),
    nextLevel.id,
    state?.progress?.currentLevelId ?? "junior",
  ];
  const nextProgress = {
    currentLevelId: nextLevel.id,
    unlockedLevelIds: [...new Set(unlockedIds)],
    totalScore,
  };
  await updateUserProgress(uid, nextProgress);
  // The progress just written is passed along, so the achievement check does
  // not have to re-read the document it already has.
  await checkAchievements(uid, (state?.assessments ?? {}) as AssessmentMap, {
    ...state,
    progress: nextProgress,
  });

  return {
    fromLevel: levels.find((l) => l.id === state?.progress?.currentLevelId)?.name ?? "",
    toLevel: nextLevel.name,
    score: totalScore,
  };
}

export async function toggleProjectCompletion(
  projectId: string,
  completed: boolean,
) {
  const uid = getUid();
  await ensureUserState(uid);
  const stateRef = doc(db, ...userStatePath(uid));
  const completedAt = completed
    ? (serverTimestamp() as unknown as Date)
    : null;
  const statePayload = { projectId, completed, completedAt };
  await setDoc(stateRef, { projects: { [projectId]: statePayload } }, { merge: true });

  const cachedProjects = userStateStore.peek(uid).data?.projects ?? {};
  patchCachedUserState(uid, {
    projects: {
      ...cachedProjects,
      [projectId]: {
        projectId,
        completed,
        completedAt: completed ? new Date() : null,
      },
    },
  });

  if (completed) {
    void syncStreak();
    // A project can be the last missing level-up requirement. Without this
    // check the level (and its level_up achievement) stays locked until the
    // user toggles some other subtopic. The project is already saved, so a
    // failed level-up check must not roll it back in the UI.
    try {
      await checkLevelUp();
    } catch (error) {
      console.error("Error checking level up after project completion:", error);
    }
  }
}
