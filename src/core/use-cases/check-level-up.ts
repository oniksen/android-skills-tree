import { calcTotalScore, isSkillComplete } from "@/core/domain/scoring";
import type { AssessmentMap } from "@/core/domain/achievement-conditions";
import { levelDirectionId, type Level } from "@/data/levels";
import type { Category } from "@/data/categories";
import type { Skill } from "@/data/skills/types";
import type { UserState } from "@/types";

export interface CheckLevelUpInput {
  state: UserState | null;
  levels: Level[];
  categories: Category[];
  skills: Skill[];
}

export interface CheckLevelUpResult {
  nextLevel: Level;
  totalScore: number;
}

/**
 * Pure decision: whether the current grade can be closed.
 * Data is injected so the domain does not depend on static catalogs.
 */
export function checkLevelUpEligibility({
  state,
  levels,
  categories,
  skills,
}: CheckLevelUpInput): CheckLevelUpResult | null {
  const userProgress = state?.progress;
  if (!userProgress) return null;

  const currentLevelId = userProgress.currentLevelId || levels[0]?.id;
  const currentLevel = levels.find((level) => level.id === currentLevelId);
  if (!currentLevel) return null;

  const directionLevels = levels
    .filter((level) => levelDirectionId(level) === levelDirectionId(currentLevel))
    .sort((a, b) => a.levelOrder - b.levelOrder);
  const currentIndex = directionLevels.findIndex((level) => level.id === currentLevelId);
  if (currentIndex < 0 || currentIndex >= directionLevels.length - 1) return null;

  const nextLevel = directionLevels[currentIndex + 1];
  const assessmentMap = (state?.assessments ?? {}) as AssessmentMap;

  const requiredSkills = skills.filter(
    (s) =>
      categories.some(
        (c) => c.id === s.categoryId && c.levelId === currentLevelId,
      ) && s.requiredForLevelUp,
  );

  if (requiredSkills.length > 0) {
    const allRequiredComplete = requiredSkills.every((s) =>
      isSkillComplete(s.id, state?.assessments?.[s.id]?.subtopics),
    );
    if (!allRequiredComplete) return null;
  }

  if (nextLevel.requiredProjectCount > 0) {
    const projects = state?.projects ?? {};
    const completedCount = Object.values(projects).filter((p) => p.completed).length;
    if (completedCount < nextLevel.requiredProjectCount) return null;
  }

  return { nextLevel, totalScore: calcTotalScore(assessmentMap) };
}
