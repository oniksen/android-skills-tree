import type { Category } from "@/data/categories";
import type { Level } from "@/data/levels";
import type { Skill } from "@/data/skills/types";
import type { CurrencyData, UserState } from "@/types";
import { calcSkillScore, calcTotalScore } from "@/core/domain/scoring";
import { evaluateAchievements } from "@/core/domain/achievement-conditions";
import { planAchievementReconcile } from "@/core/domain/achievement-reconcile";
import { isDayCovered } from "@/core/domain/streak";
import { computeAssessmentToggle } from "@/core/use-cases/compute-assessment-toggle";
import { computeStreakSync } from "@/core/use-cases/compute-streak-sync";
import { checkLevelUpEligibility } from "@/core/use-cases/check-level-up";

export interface LessonToggleInput {
  state: UserState;
  skillId: string;
  subtopicName: string;
  today: string;
  levels: Level[];
  categories: Category[];
  skills: Skill[];
}

export interface LessonToggleResult {
  nextValue: boolean;
  nextSubtopics: Record<string, boolean>;
  newScore: number;
  complete: boolean;
  justCompleted: boolean;
  completionChanged: boolean;
  awarded: number;
  nextCurrency?: CurrencyData;
  levelUp: {
    fromLevel: string;
    toLevel: string;
    score: number;
  } | null;
}

export interface LessonTogglePlan {
  result: LessonToggleResult;
  state: UserState;
  streakChanged: boolean;
  /** Achievement keys created by this plan; adapters stamp them server-side. */
  addedAchievementKeys: string[];
}

/**
 * Every side effect of marking a lesson, computed from one state snapshot:
 * assessment + XP, crystals, streak, level-up and achievement reconciliation.
 * The adapter writes the returned state in a single transaction.
 */
export function computeLessonToggle({
  state,
  skillId,
  subtopicName,
  today,
  levels,
  categories,
  skills,
}: LessonToggleInput): LessonTogglePlan {
  const assessment = state.assessments?.[skillId] ?? {};
  const storedSubtopics = assessment.subtopics ?? {};
  const currency = state.currency;
  const balance = typeof currency?.balance === "number" ? currency.balance : 0;
  const claimedSkills =
    currency?.claimedSkills && typeof currency.claimedSkills === "object"
      ? currency.claimedSkills
      : {};
  const items =
    currency?.items && typeof currency.items === "object" ? currency.items : {};

  const toggle = computeAssessmentToggle({
    skillId,
    subtopicName,
    storedSubtopics,
    claimedSkills,
  });
  const newScore = calcSkillScore(skillId, toggle.nextSubtopics);

  const nextAssessments = {
    ...(state.assessments ?? {}),
    [skillId]: {
      score: newScore,
      subtopics: toggle.nextSubtopics,
      updatedAt: new Date(),
    },
  };
  const totalScore = calcTotalScore(nextAssessments);

  let nextCurrency: CurrencyData | undefined;
  if (toggle.awarded > 0) {
    nextCurrency = {
      balance: balance + toggle.awarded,
      items,
      claimedSkills: {
        ...claimedSkills,
        [skillId]: new Date().toISOString(),
      },
      updatedAt: new Date(),
    };
  }

  let nextStreak = state.streak;
  let streakChanged = false;
  if (toggle.nextValue && !isDayCovered(state.streak, today)) {
    const sync = computeStreakSync({ today, existing: state.streak });
    nextStreak = sync.data;
    streakChanged = sync.changed;
  }

  let nextProgress = { ...state.progress, totalScore };
  let levelUp: LessonToggleResult["levelUp"] = null;
  const decision = checkLevelUpEligibility({
    state: {
      ...state,
      assessments: nextAssessments,
      progress: nextProgress,
      streak: nextStreak,
      currency: nextCurrency ?? currency,
    },
    levels,
    categories,
    skills,
  });
  if (decision) {
    const { nextLevel } = decision;
    nextProgress = {
      currentLevelId: nextLevel.id,
      unlockedLevelIds: [
        ...new Set([
          ...(state.progress?.unlockedLevelIds ?? []),
          nextLevel.id,
          state.progress?.currentLevelId ?? "junior",
        ]),
      ],
      totalScore: decision.totalScore,
    };
    levelUp = {
      fromLevel:
        levels.find((level) => level.id === state.progress?.currentLevelId)?.name ?? "",
      toLevel: nextLevel.name,
      score: decision.totalScore,
    };
  }

  // Category/level awards only move when a skill completion, the longest
  // streak or the unlocked levels move; otherwise skip the expensive pass.
  const shouldReconcile = toggle.completionChanged || levelUp !== null || streakChanged;
  const reconcile = shouldReconcile
    ? planAchievementReconcile({
        existing: state.achievements,
        awards: evaluateAchievements({
          assessmentMap: nextAssessments,
          longestStreak: nextStreak.longestStreak,
          unlockedLevelIds: nextProgress.unlockedLevelIds,
        }),
        longestStreak: nextStreak.longestStreak,
      })
    : null;

  return {
    result: {
      nextValue: toggle.nextValue,
      nextSubtopics: toggle.nextSubtopics,
      newScore,
      complete: toggle.complete,
      justCompleted: toggle.justCompleted,
      completionChanged: toggle.completionChanged,
      awarded: toggle.awarded,
      nextCurrency,
      levelUp,
    },
    state: {
      ...state,
      assessments: nextAssessments,
      progress: nextProgress,
      currency: nextCurrency ?? currency,
      streak: nextStreak,
      achievements: reconcile?.nextMap ?? state.achievements,
    },
    streakChanged,
    addedAchievementKeys: reconcile?.addedKeys ?? [],
  };
}
