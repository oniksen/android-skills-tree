"use client";

import { useEffect, useRef, useState } from "react";
import { useAchievements } from "@/hooks/useAchievements";
import { useAssessments } from "@/hooks/useAssessments";
import { useProjectProgress } from "@/hooks/useProjectProgress";
import { useStreak } from "@/hooks/useStreak";
import { getAchievementCatalog } from "@/data/achievements";
import { getAchievementProgress } from "@/core/domain/achievement-conditions";
import {
  detectAchievementChanges,
  getConfettiCount,
  isTieredAchievementType,
} from "@/features/achievements/lib/celebration-utils";
import AchievementCelebration, {
  type CelebrationItem,
} from "@/features/achievements/components/AchievementCelebration";

export default function AchievementUnlockWatcher() {
  const { achievements, loading: achievementsLoading } = useAchievements();
  const { assessmentMap } = useAssessments();
  const { projectMap } = useProjectProgress();
  const { longestStreak } = useStreak();

  const [queue, setQueue] = useState<CelebrationItem[]>([]);
  const [current, setCurrent] = useState<CelebrationItem | null>(null);

  const knownRef = useRef<Map<string, string | null> | null>(null);
  const latestRef = useRef({ assessmentMap, longestStreak, projectMap });

  useEffect(() => {
    latestRef.current = { assessmentMap, longestStreak, projectMap };
  }, [assessmentMap, longestStreak, projectMap]);

  useEffect(() => {
    if (achievementsLoading) return;

    const catalog = getAchievementCatalog();
    const progressContext = {
      assessmentMap: latestRef.current.assessmentMap,
      streakDays: latestRef.current.longestStreak,
      projectMap: latestRef.current.projectMap,
    };

    // Tiers are derived from progress, not stored on the achievement record.
    // Only progress achievements have tiers; one-off badges keep null here and
    // celebrate with their own icon instead of a gem.
    const snapshot = new Map<string, string | null>();
    for (const achievement of achievements) {
      const def = catalog.find((candidate) => candidate.matches(achievement));
      const tier =
        def && isTieredAchievementType(def.type)
          ? getAchievementProgress(def, progressContext).tier
          : null;
      snapshot.set(achievement.id, tier);
    }

    const changes = detectAchievementChanges(knownRef.current, snapshot);
    knownRef.current = snapshot;

    if (changes.length === 0) return;

    const items: CelebrationItem[] = changes.map((change) => {
      const achievement = achievements.find((item) => item.id === change.id);
      const def = achievement
        ? catalog.find((candidate) => candidate.matches(achievement))
        : undefined;

      return {
        id: `${change.id}:${change.kind}:${change.tier ?? "base"}`,
        title: def?.title ?? "Достижение",
        tier: change.tier,
        icon: change.tier ? undefined : (def?.icon ?? achievement?.id),
        count: getConfettiCount(change.tier),
      };
    });

    setQueue((previous) => [...previous, ...items]);
  }, [achievements, achievementsLoading]);

  useEffect(() => {
    if (current || queue.length === 0) return;
    const timer = window.setTimeout(() => {
      setCurrent(queue[0]);
      setQueue((previous) => previous.slice(1));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [current, queue]);

  if (!current) return null;

  return (
    <AchievementCelebration item={current} onDone={() => setCurrent(null)} />
  );
}
