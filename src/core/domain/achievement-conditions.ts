import { levels, levelDirectionId } from "@/data/levels";
import { categories } from "@/data/categories";
import { directions } from "@/data/directions";
import { getSkillsByLevelId, skills } from "@/data/skills";
import { curriculumThemes } from "@/data/themes";
import {
  calcCategoryCompletionPercent,
  calcDirectionCompletionPercent,
  calcLevelCompletionPercent,
  calcSkillsCompletionPercent,
  calcTotalCompletionPercent,
  isSkillComplete,
} from "@/core/domain/scoring";
import { ACHIEVEMENT_TIERS, getAchievementTier, getTierProgress } from "@/core/domain/achievement-tiers";
import { STREAK_ACHIEVEMENT_DAYS } from "@/core/domain/streak";

export type AssessmentMap = Record<string, { subtopics?: Record<string, boolean> }>;

export const ACHIEVEMENT_UNLOCK_THRESHOLD = ACHIEVEMENT_TIERS[0].threshold;
export const PATH_COMPLETE_UNLOCK_THRESHOLD = ACHIEVEMENT_UNLOCK_THRESHOLD;

export const ASSESSMENT_AWARD_TYPES = new Set<string>([
  "category_perfect",
  "level_master",
  "grade_complete",
  "grade_base_complete",
  "theme_master",
  "track_complete",
  "path_complete",
]);

export function getAssessmentAwardKeys(assessmentMap: AssessmentMap): Set<string> {
  const awards = evaluateAchievements({ assessmentMap });
  const keys = new Set<string>();
  for (const award of awards) {
    if (!ASSESSMENT_AWARD_TYPES.has(award.type)) continue;
    keys.add(achievementKey(award.type, award.metadata));
  }
  return keys;
}

export interface AchievementContext {
  assessmentMap: AssessmentMap;
  longestStreak?: number;
  unlockedLevelIds?: string[];
}

export interface AchievementProgressContext {
  assessmentMap: AssessmentMap;
  streakDays?: number;
  projectMap?: Record<string, boolean>;
}

export interface AchievementAward {
  type: string;
  metadata: Record<string, unknown>;
  matchKey?: string;
  matchValue?: unknown;
}

// Типы без записи здесь дедуплицируются только по type.
export const ACHIEVEMENT_MATCH_KEY: Record<string, string | undefined> = {
  category_perfect: "category_id",
  level_master: "level_id",
  grade_complete: "level_id",
  grade_base_complete: "level_id",
  theme_master: "theme_id",
  track_complete: "direction_id",
  level_up: "to_level",
};

export function achievementKey(
  type: string,
  metadata: Record<string, unknown> | undefined,
): string {
  const matchKey = ACHIEVEMENT_MATCH_KEY[type];
  if (!matchKey || !metadata) return type;
  const value = metadata[matchKey];
  return value === undefined ? type : `${type}::${String(value)}`;
}

export function isCategoryPerfect(
  categoryId: string,
  assessmentMap: AssessmentMap,
): boolean {
  const categorySkills = skills.filter((s) => s.categoryId === categoryId);
  if (categorySkills.length === 0) return false;

  return categorySkills.every((skill) =>
    isSkillComplete(skill.id, assessmentMap[skill.id]?.subtopics),
  );
}

export function isLevelMastered(
  levelId: string,
  assessmentMap: AssessmentMap,
): boolean {
  const levelCategories = categories.filter((c) => c.levelId === levelId);
  if (levelCategories.length === 0) return false;

  return levelCategories.every((cat) => isCategoryPerfect(cat.id, assessmentMap));
}

function isLevelBaseComplete(levelId: string, assessmentMap: AssessmentMap): boolean {
  const required = getSkillsByLevelId(levelId).filter(
    (skill) => skill.requiredForLevelUp,
  );
  if (required.length === 0) return false;
  return required.every((skill) =>
    isSkillComplete(skill.id, assessmentMap[skill.id]?.subtopics),
  );
}

export function isThemeMastered(
  skillIds: readonly string[],
  assessmentMap: AssessmentMap,
): boolean {
  if (skillIds.length === 0) return false;
  return skillIds.every((skillId) =>
    isSkillComplete(skillId, assessmentMap[skillId]?.subtopics),
  );
}

export function evaluateAchievements(context: AchievementContext): AchievementAward[] {
  const { assessmentMap, longestStreak = 0, unlockedLevelIds = [] } = context;
  const awards: AchievementAward[] = [];

  for (const cat of categories) {
    const progress = calcCategoryCompletionPercent(cat.id, assessmentMap);
    if (progress < ACHIEVEMENT_UNLOCK_THRESHOLD) continue;
    awards.push({
      type: "category_perfect",
      metadata: {
        category_id: cat.id,
        category_name: cat.name,
        level_id: cat.levelId,
      },
      matchKey: ACHIEVEMENT_MATCH_KEY.category_perfect,
      matchValue: cat.id,
    });
  }

  for (const level of levels) {
    const progress = calcLevelCompletionPercent(level.id, assessmentMap);
    if (progress >= ACHIEVEMENT_UNLOCK_THRESHOLD) {
      awards.push({
        type: "level_master",
        metadata: {
          level_id: level.id,
          level_name: level.name,
          level_slug: level.slug,
          direction_id: levelDirectionId(level),
        },
        matchKey: ACHIEVEMENT_MATCH_KEY.level_master,
        matchValue: level.id,
      });
    }
    if (progress >= 100) {
      awards.push({
        type: "grade_complete",
        metadata: {
          level_id: level.id,
          level_name: level.name,
          level_slug: level.slug,
          direction_id: levelDirectionId(level),
        },
        matchKey: ACHIEVEMENT_MATCH_KEY.grade_complete,
        matchValue: level.id,
      });
    }
    if (isLevelBaseComplete(level.id, assessmentMap)) {
      awards.push({
        type: "grade_base_complete",
        metadata: {
          level_id: level.id,
          level_name: level.name,
          level_slug: level.slug,
          direction_id: levelDirectionId(level),
        },
        matchKey: ACHIEVEMENT_MATCH_KEY.grade_base_complete,
        matchValue: level.id,
      });
    }
  }

  for (const theme of curriculumThemes) {
    if (!isThemeMastered(theme.skillIds, assessmentMap)) continue;
    awards.push({
      type: "theme_master",
      metadata: {
        theme_id: theme.id,
        theme_name: theme.name,
        direction_id: theme.directionId,
        grade: theme.grade,
      },
      matchKey: ACHIEVEMENT_MATCH_KEY.theme_master,
      matchValue: theme.id,
    });
  }

  for (const direction of directions) {
    const progress = calcDirectionCompletionPercent(direction.id, assessmentMap);
    if (progress < 100) continue;
    awards.push({
      type: "track_complete",
      metadata: {
        direction_id: direction.id,
        direction_name: direction.name,
      },
      matchKey: ACHIEVEMENT_MATCH_KEY.track_complete,
      matchValue: direction.id,
    });
  }

  const totalProgress = calcTotalCompletionPercent(assessmentMap);
  if (totalProgress >= PATH_COMPLETE_UNLOCK_THRESHOLD) {
    awards.push({ type: "path_complete", metadata: {} });
  }

  const unlocked = new Set(unlockedLevelIds);
  const androidLevels = levels
    .filter((level) => levelDirectionId(level) === "android")
    .sort((a, b) => a.levelOrder - b.levelOrder);
  for (let i = 0; i < androidLevels.length - 1; i += 1) {
    const from = androidLevels[i];
    const to = androidLevels[i + 1];
    if (!unlocked.has(to.id)) continue;
    awards.push({
      type: "level_up",
      metadata: { from_level: from.name, to_level: to.name },
      matchKey: ACHIEVEMENT_MATCH_KEY.level_up,
      matchValue: to.name,
    });
  }

  for (const days of STREAK_ACHIEVEMENT_DAYS) {
    if (longestStreak < days) continue;
    awards.push({ type: `streak_${days}`, metadata: { days } });
  }

  return awards;
}

export function selectMissingAwards(
  awards: AchievementAward[],
  existingKeys: Iterable<string>,
): AchievementAward[] {
  const seen = new Set(existingKeys);
  const missing: AchievementAward[] = [];

  for (const award of awards) {
    const key = achievementKey(award.type, award.metadata);
    if (seen.has(key)) continue;
    seen.add(key);
    missing.push(award);
  }

  return missing;
}

export function getAchievementProgress(
  def: {
    type: string;
    id: string;
    levelId?: string;
    fromLevelId?: string;
    toLevelId?: string;
    directionId?: string;
    skillIds?: string[];
  },
  context: AchievementProgressContext,
): { progress: number; tier: string | null; tierProgress: number } {
  let progress = 0;

  if (def.type === "category_perfect") {
    const categoryId = def.id.split(":")[1];
    if (categoryId) progress = calcCategoryCompletionPercent(categoryId, context.assessmentMap);
  } else if (def.type === "level_master" || def.type === "grade_complete") {
    const levelId = def.id.split(":")[1];
    if (levelId) progress = calcLevelCompletionPercent(levelId, context.assessmentMap);
  } else if (def.type === "grade_base_complete") {
    const levelId = def.id.split(":")[1];
    if (levelId) {
      const required = getSkillsByLevelId(levelId).filter(
        (skill) => skill.requiredForLevelUp,
      );
      progress = calcSkillsCompletionPercent(
        required.map((skill) => skill.id),
        context.assessmentMap,
      );
    }
  } else if (def.type === "theme_master") {
    progress = calcSkillsCompletionPercent(
      def.skillIds ?? [],
      context.assessmentMap,
    );
  } else if (def.type === "track_complete") {
    const directionId = def.directionId ?? def.id.split(":")[1];
    if (directionId) progress = calcDirectionCompletionPercent(directionId, context.assessmentMap);
  } else if (def.type === "path_complete") {
    progress = calcTotalCompletionPercent(context.assessmentMap);
  } else if (def.type.startsWith("streak_")) {
    const days = Number(def.id.split(":")[1]);
    progress = days > 0 ? Math.min(((context.streakDays ?? 0) / days) * 100, 100) : 0;
  } else if (def.type === "level_up") {
    const requiredSkills = def.fromLevelId
      ? getSkillsByLevelId(def.fromLevelId).filter(
          (skill) => skill.requiredForLevelUp,
        )
      : [];
    const completedSkills = requiredSkills.filter((skill) =>
      isSkillComplete(skill.id, context.assessmentMap[skill.id]?.subtopics),
    ).length;
    const skillsPercent =
      requiredSkills.length > 0
        ? (completedSkills / requiredSkills.length) * 100
        : 100;

    const nextLevel = def.toLevelId
      ? levels.find((level) => level.id === def.toLevelId)
      : undefined;
    const projectTarget = nextLevel?.requiredProjectCount ?? 0;
    const completedProjects = context.projectMap
      ? Object.values(context.projectMap).filter(Boolean).length
      : 0;
    const projectPercent =
      projectTarget > 0
        ? Math.min((completedProjects / projectTarget) * 100, 100)
        : 100;

    progress = Math.min(skillsPercent, projectPercent);
  }

  return {
    progress,
    tier: getAchievementTier(progress),
    tierProgress: getTierProgress(progress),
  };
}
