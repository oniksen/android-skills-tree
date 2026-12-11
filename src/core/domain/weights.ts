import { skills, type Difficulty } from "@/data/skills";
import { categories } from "@/data/categories";
import { levelDirectionId, levels } from "@/data/levels";

export const DIFFICULTY_WEIGHT: Record<Difficulty, number> = {
  easy: 2,
  medium: 3,
  hard: 5,
};

/** Multiplier by grade position inside a direction. */
export const LEVEL_MULTIPLIER: Record<string, number> = {
  junior: 2,
  middle: 4,
  senior: 6,
};

export const LEVEL_UP_THRESHOLD = 0.8;

const FALLBACK_DIFFICULTY: Difficulty = "medium";

function levelIdByCategoryId(): Map<string, string> {
  return new Map(categories.map((category) => [category.id, category.levelId]));
}

const categoryLevelIds = levelIdByCategoryId();

function levelMultiplier(levelId: string): number {
  const level = levels.find((item) => item.id === levelId);
  if (!level) return 1;
  return LEVEL_MULTIPLIER[level.slug] ?? 1;
}

function buildSkillWeights(): Map<string, number> {
  const weights = new Map<string, number>();

  for (const skill of skills) {
    const levelId = categoryLevelIds.get(skill.categoryId) ?? "";
    const multiplier = levelMultiplier(levelId);
    const difficulty = skill.difficulty ?? FALLBACK_DIFFICULTY;
    weights.set(skill.id, DIFFICULTY_WEIGHT[difficulty] * multiplier);
  }

  return weights;
}

const skillWeights = buildSkillWeights();

const categoryMaxScores = new Map<string, number>();
const levelMaxScores = new Map<string, number>();
const levelMinScores = new Map<string, number>();

/**
 * Thresholds are cumulative inside one direction: specialization progress
 * never inflates or unlocks the Android core and vice versa.
 */
function buildThresholds(): void {
  const directionIds = [...new Set(levels.map(levelDirectionId))];

  for (const directionId of directionIds) {
    const directionLevels = levels
      .filter((level) => levelDirectionId(level) === directionId)
      .sort((a, b) => a.levelOrder - b.levelOrder);
    let cumulative = 0;

    directionLevels.forEach((level, index) => {
      let levelTotal = 0;

      for (const category of categories.filter((c) => c.levelId === level.id)) {
        const categoryTotal = skills
          .filter((s) => s.categoryId === category.id)
          .reduce((sum, s) => sum + (skillWeights.get(s.id) ?? 0), 0);

        categoryMaxScores.set(category.id, categoryTotal);
        levelTotal += categoryTotal;
      }

      levelMinScores.set(
        level.id,
        index === 0 ? 0 : cumulative + Math.round(levelTotal * LEVEL_UP_THRESHOLD),
      );

      cumulative += levelTotal;
      levelMaxScores.set(level.id, cumulative);
    });
  }
}

buildThresholds();

export function getSkillWeight(skillId: string): number {
  return skillWeights.get(skillId) ?? 0;
}

export function getSkillDifficulty(skillId: string): Difficulty {
  return skills.find((s) => s.id === skillId)?.difficulty ?? FALLBACK_DIFFICULTY;
}

export function getCategoryMaxScore(categoryId: string): number {
  return categoryMaxScores.get(categoryId) ?? 0;
}

export function getLevelMaxScore(levelId: string): number {
  return levelMaxScores.get(levelId) ?? 0;
}

/**
 * XP of the level's `requiredForLevelUp` skills — the XP part of the base-grade
 * gate. Unlike `getLevelMaxScore`, this is scoped to `levelId` only and is not
 * cumulative, so it compares directly with `calcLevelScore(levelId)`.
 */
export function getRequiredSkillsScore(levelId: string): number {
  return skills
    .filter(
      (s) =>
        s.requiredForLevelUp &&
        categoryLevelIds.get(s.categoryId) === levelId,
    )
    .reduce((sum, s) => sum + getSkillWeight(s.id), 0);
}

export function getLevelMinScore(levelId: string): number {
  return levelMinScores.get(levelId) ?? 0;
}

/**
 * Minimum total XP to finish `levelId`: previous levels of the same direction
 * plus 80% of the level's own maximum. This is the level-up gate;
 * `getLevelMinScore` is the minimum to be considered at the level.
 */
export function getLevelCompletionMinScore(levelId: string): number {
  const level = levels.find((item) => item.id === levelId);
  if (!level) return 0;
  const directionId = levelDirectionId(level);
  const directionLevels = levels
    .filter((item) => levelDirectionId(item) === directionId)
    .sort((a, b) => a.levelOrder - b.levelOrder);
  const index = directionLevels.findIndex((item) => item.id === levelId);
  if (index === -1) return 0;
  const previousMax = index === 0 ? 0 : getLevelMaxScore(directionLevels[index - 1].id);
  const ownMax = getLevelMaxScore(levelId) - previousMax;
  return previousMax + Math.round(ownMax * LEVEL_UP_THRESHOLD);
}

export function getTotalMaxScore(): number {
  const androidLevels = levels
    .filter((level) => levelDirectionId(level) === "android")
    .sort((a, b) => a.levelOrder - b.levelOrder);
  return getLevelMaxScore(androidLevels[androidLevels.length - 1]?.id ?? "");
}

if (process.env.NODE_ENV !== "production") {
  for (const skill of skills) {
    if (!skill.difficulty) {
      console.warn(
        `[weights] skill "${skill.id}" has no difficulty, using "${FALLBACK_DIFFICULTY}"`,
      );
    }
  }
}
