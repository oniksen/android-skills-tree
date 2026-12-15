import { doc, setDoc, runTransaction, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { AchievementAward } from "@/core/domain/achievement-conditions";
import { planAchievementReconcile } from "@/core/domain/achievement-reconcile";
import { userStatePath } from "@/adapters/firestore-client/paths";
import { readUserState, ensureUserState, normalizeUserState } from "@/adapters/firestore-client/state";
import type { UserProgress, UserState } from "@/types";
import { recordWrite } from "@/shared/lib/firestore-metrics";

const DEFAULT_USER_PROGRESS: UserProgress = {
  currentLevelId: "junior",
  unlockedLevelIds: ["junior"],
  totalScore: 0,
};

export async function getUserProgress(uid: string): Promise<UserProgress> {
  const state = await readUserState(uid);
  return (state?.progress as UserProgress | undefined) ?? DEFAULT_USER_PROGRESS;
}

export async function updateUserProgress(
  uid: string,
  data: Partial<UserProgress>,
) {
  await ensureUserState(uid);
  await setDoc(doc(db, ...userStatePath(uid)), { progress: data }, { merge: true });
}

export async function getProjectProgressMap(
  uid: string,
): Promise<Record<string, boolean>> {
  const state = await readUserState(uid);
  const map: Record<string, boolean> = {};
  if (state?.projects) {
    for (const key of Object.keys(state.projects)) {
      map[key] = state.projects[key].completed;
    }
  }
  return map;
}

export interface ReconcileAchievementsResult {
  added: number;
  removed: number;
  updated: number;
}

export async function reconcileAchievements(
  uid: string,
  awards: AchievementAward[],
  _state?: UserState,
): Promise<ReconcileAchievementsResult> {
  await ensureUserState(uid);
  void _state;
  const stateRef = doc(db, ...userStatePath(uid));

  const resultCounts = await runTransaction(db, async (tx) => {
    const snap = await tx.get(stateRef);
    const snapData = typeof snap?.data === "function" ? snap.data() : undefined;
    const userState = normalizeUserState(snapData);

    const plan = planAchievementReconcile({
      existing: userState?.achievements,
      awards,
      longestStreak: userState?.streak?.longestStreak ?? 0,
    });

    if (plan.result.added > 0 || plan.result.removed > 0 || plan.result.updated > 0) {
      const nextMap = { ...plan.nextMap };
      for (const key of plan.addedKeys) {
        nextMap[key] = {
          ...nextMap[key],
          achievedAt: serverTimestamp() as unknown as Date,
        };
      }
      tx.update(stateRef, { achievements: nextMap });
    }
    return plan.result;
  });

  if (resultCounts.added + resultCounts.removed + resultCounts.updated > 0) {
    recordWrite("reconcileAchievements", 1);
  }
  return resultCounts;
}
