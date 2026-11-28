"use client";

import Link from "next/link";
import type { AchievementDef } from "@/data/achievements";
import { AchievementCard, TierIcon } from "@/features/achievements";
import { getAchievementProgress } from "@/core/domain/achievement-conditions";
import ProgressBar from "@/shared/ui/ProgressBar";
import type { Achievement } from "@/types";

interface AchievementsShowcaseProps {
  catalog: AchievementDef[];
  earnedIds: string[];
  achievements: Achievement[];
  assessmentMap: Record<string, { subtopics?: Record<string, boolean> }>;
  longestStreak: number;
  projectMap: Record<string, boolean>;
  /** Short list for the dashboard's top row instead of the full badge grid. */
  compact?: boolean;
}

export default function AchievementsShowcase({
  catalog,
  earnedIds,
  achievements,
  assessmentMap,
  longestStreak,
  projectMap,
  compact = false,
}: AchievementsShowcaseProps) {
  const earned = new Set(earnedIds);
  const earnedDefs = catalog
    .filter((def) => earned.has(def.id))
    .sort((a, b) => {
      const aTime = achievements.find((item) => a.matches(item))?.achievedAt.getTime() ?? 0;
      const bTime = achievements.find((item) => b.matches(item))?.achievedAt.getTime() ?? 0;
      return bTime - aTime;
    });

  const progressContext = { assessmentMap, streakDays: longestStreak, projectMap };
  const upcoming = catalog
    .filter((def) => !earned.has(def.id))
    .map((def) => ({ def, status: getAchievementProgress(def, progressContext) }))
    .filter(({ status }) => status.progress > 0 && status.progress < 100)
    .sort((a, b) => b.status.progress - a.status.progress)[0];

  return (
    <div className="group relative card-surface h-full overflow-hidden rounded-lg p-5 transition-colors duration-200 hover:border-blue-500/40">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/40 to-transparent" />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-mono text-sm font-semibold text-slate-300">
          <span className="text-slate-600">##</span> Достижения{" "}
          <span className="text-slate-500">[{earned.size}/{catalog.length}]</span>
        </h2>
        <Link
          href="/achievements"
          className="font-mono text-xs text-blue-600 underline-offset-4 hover:underline"
        >
          все достижения →
        </Link>
      </div>

      {compact ? (
        <ul className="mt-4 space-y-2">
          {earnedDefs.slice(0, 2).map((def) => {
            const status = getAchievementProgress(def, progressContext);
            return (
              <li
                key={def.id}
                className="flex items-center justify-between gap-2 rounded-md border border-white/[0.06] bg-white/[0.02] px-3 py-2"
              >
                <span className="flex min-w-0 items-center gap-2 text-xs text-white">
                  <span aria-hidden>{status.tier ? <TierIcon tier={status.tier} className="h-5 w-5" /> : def.icon}</span>
                  <span className="truncate">{def.title}</span>
                </span>
                <span className="shrink-0 font-mono text-[10px] text-emerald-500">
                  получено
                </span>
              </li>
            );
          })}
          {upcoming && (
            <li className="flex items-center justify-between gap-2 rounded-md border border-dashed border-blue-500/40 bg-blue-500/[0.04] px-3 py-2">
              <span className="flex min-w-0 items-center gap-2 text-xs text-blue-600">
                <span aria-hidden>{upcoming.def.icon}</span>
                <span className="truncate">{upcoming.def.title}</span>
              </span>
              <span className="shrink-0 font-mono text-[10px] text-slate-300">
                {Math.round(upcoming.status.progress)}%
              </span>
            </li>
          )}
        </ul>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {earnedDefs.map((def) => {
            const achievement = achievements.find((item) => def.matches(item));
            const status = getAchievementProgress(def, progressContext);
            const icon = status.tier ? (
              <TierIcon tier={status.tier} className="h-7 w-7" />
            ) : (
              def.icon
            );

            return (
              <AchievementCard
                key={def.id}
                title={def.title}
                icon={icon}
                condition={def.condition}
                achievedAt={achievement?.achievedAt ?? null}
                tier={status.tier}
                tierProgress={status.tierProgress}
              />
            );
          })}

          {upcoming && (
            <div className="flex h-full flex-col rounded-lg border border-dashed border-blue-500/40 bg-blue-500/[0.04] p-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-blue-600">
                  На подходе
                </span>
                <span className="font-mono text-xs text-slate-300">
                  {Math.round(upcoming.status.progress)}%
                </span>
              </div>
              <p className="mt-2 truncate text-sm font-medium text-white">{upcoming.def.title}</p>
              <p className="mt-1 text-xs text-slate-500">{upcoming.def.condition}</p>
              <div className="mt-auto pt-3">
                <ProgressBar
                  current={Math.round(upcoming.status.progress)}
                  max={100}
                  tone="coral"
                  showLabel={false}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
