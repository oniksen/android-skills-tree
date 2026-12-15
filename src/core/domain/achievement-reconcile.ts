import {
  achievementKey,
  type AchievementAward,
} from "@/core/domain/achievement-conditions";
import type { Achievement } from "@/types";

export interface AchievementReconcileResult {
  added: number;
  removed: number;
  updated: number;
}

export interface AchievementReconcilePlan {
  nextMap: Record<string, Achievement>;
  result: AchievementReconcileResult;
  /** Keys created by this plan; adapters stamp them with a server timestamp. */
  addedKeys: string[];
}

/**
 * Pure reconciliation of the stored achievement map against the desired
 * awards: adds missing ones, drops stale/duplicate entries and moves legacy
 * auto-id entries onto their deterministic key while keeping `achievedAt`.
 */
export function planAchievementReconcile({
  existing,
  awards,
  longestStreak,
  achievedAt = new Date(),
}: {
  existing: Record<string, Achievement> | undefined;
  awards: AchievementAward[];
  longestStreak: number;
  achievedAt?: Date;
}): AchievementReconcilePlan {
  const current = existing ?? {};

  const desired = new Map<string, AchievementAward>();
  for (const award of awards) {
    desired.set(achievementKey(award.type, award.metadata), award);
  }

  // Streak achievements are kept while the longest streak still justifies
  // them, even if the caller's award list does not mention them.
  for (const ach of Object.values(current)) {
    if (typeof ach?.type !== "string" || !ach.type.startsWith("streak_")) continue;
    const days = Number(ach.type.slice("streak_".length));
    if (!Number.isFinite(days) || days > longestStreak) continue;
    const key = achievementKey(ach.type, ach.metadata ?? {});
    if (!desired.has(key)) {
      desired.set(key, { type: ach.type, metadata: ach.metadata ?? {} });
    }
  }

  const result: AchievementReconcileResult = { added: 0, removed: 0, updated: 0 };
  const addedKeys: string[] = [];
  const kept = new Map<string, { key: string; ach: Achievement }>();

  for (const [entryKey, ach] of Object.entries(current)) {
    if (typeof ach?.type !== "string" || !ach.type) {
      result.removed += 1;
      continue;
    }
    const key = achievementKey(ach.type, ach.metadata);
    if (!desired.has(key) || kept.has(key)) {
      result.removed += 1;
      continue;
    }
    kept.set(key, { key: entryKey, ach });
  }

  const nextMap: Record<string, Achievement> = {};

  for (const [key, award] of desired) {
    const existingEntry = kept.get(key);
    if (!existingEntry) {
      result.added += 1;
      addedKeys.push(key);
      nextMap[key] = {
        id: key,
        type: award.type,
        metadata: award.metadata,
        achievedAt,
      };
      continue;
    }

    const existingAch = existingEntry.ach;
    const existingMetadata = existingAch.metadata ?? {};
    const metadataChanged = Object.entries(award.metadata).some(
      ([field, value]) => existingMetadata[field] !== value,
    );
    const needsMove = existingAch.id !== key;
    const preservedAt = (existingAch.achievedAt ?? achievedAt) as Date;

    if (!metadataChanged && !needsMove) {
      nextMap[key] = {
        id: key,
        type: award.type,
        metadata: existingMetadata,
        achievedAt: preservedAt,
      };
      continue;
    }

    result.updated += 1;
    if (needsMove) result.removed += 1;
    nextMap[key] = {
      id: key,
      type: award.type,
      metadata: { ...existingMetadata, ...award.metadata },
      achievedAt: preservedAt,
    };
  }

  return { nextMap, result, addedKeys };
}
