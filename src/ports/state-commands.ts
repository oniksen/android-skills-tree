import type { AchievementAward, AssessmentMap } from "@/core/domain/achievement-conditions";
import type { BuyResult } from "@/core/domain/currency";
import type { AutoFreezeReport, StreakData } from "@/core/domain/streak";
import type { CurrencyData, UserProgress, UserSettings, UserState } from "@/types";

export interface ToggleSubtopicResult {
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

/** Write-side of the state boundary. All persistence goes through this port. */
export interface StateCommands {
  ensure(uid: string): Promise<void>;
  patchProgress(uid: string, patch: Partial<UserProgress>): Promise<void>;
  patchSettings(uid: string, settings: UserSettings): Promise<void>;
  toggleSubtopic(
    uid: string,
    skillId: string,
    subtopicName: string,
  ): Promise<ToggleSubtopicResult>;
  syncStreak(): Promise<StreakData | null>;
  applyAutoFreezesOnce(force?: boolean): Promise<AutoFreezeReport | null>;
  buyItem(itemId: string): Promise<BuyResult>;
  toggleProjectCompletion(projectId: string, completed: boolean): Promise<void>;
  checkLevelUp(): Promise<{
    fromLevel: string;
    toLevel: string;
    score: number;
  } | null>;
  readAssessmentMap(uid: string): Promise<AssessmentMap>;
  backfillTotalScore(
    uid: string,
    preloadedMap?: AssessmentMap | Promise<AssessmentMap>,
  ): Promise<number>;
  checkAchievements(
    uid: string,
    preloadedMap?: AssessmentMap | Promise<AssessmentMap>,
    preloadedState?: UserState,
  ): Promise<AchievementAward[]>;
  checkAchievementsOnce(
    uid: string,
    preloadedMap?: AssessmentMap | Promise<AssessmentMap>,
  ): Promise<AchievementAward[]>;
}
