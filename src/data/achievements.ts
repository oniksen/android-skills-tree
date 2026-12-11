import { levels, levelDirectionId } from "./levels";
import { categories } from "./categories";
import { directions } from "./directions";
import { curriculumThemes } from "./themes";

export const STREAK_ACHIEVEMENT_DAYS = [7, 30, 60, 100];

export interface AchievementLike {
  type: string;
  metadata: Record<string, unknown>;
}

export interface AchievementDef {
  id: string;
  type: string;
  title: string;
  icon: string;
  condition: string;
  levelId?: string;
  fromLevelId?: string;
  toLevelId?: string;
  directionId?: string;
  skillIds?: string[];
  matches: (achievement: AchievementLike) => boolean;
}

export function getAchievementCatalog(): AchievementDef[] {
  const defs: AchievementDef[] = [];

  const androidLevels = levels
    .filter((level) => levelDirectionId(level) === "android")
    .sort((a, b) => a.levelOrder - b.levelOrder);

  for (let i = 0; i < androidLevels.length - 1; i += 1) {
    const from = androidLevels[i];
    const to = androidLevels[i + 1];
    defs.push({
      id: `level-up:${from.id}-${to.id}`,
      type: "level_up",
      title: `Переход на ${to.name}`,
      icon: "🚀",
      condition: `Обязательные навыки уровня "${from.name}" на 100% и проекты`,
      fromLevelId: from.id,
      toLevelId: to.id,
      matches: (a) =>
        a.type === "level_up" &&
        a.metadata?.from_level === from.name &&
        a.metadata?.to_level === to.name,
    });
  }

  levels.forEach((level) => {
    defs.push({
      id: `grade-base-complete:${level.id}`,
      type: "grade_base_complete",
      title: `База грейда: ${level.name}`,
      icon: "🧱",
      condition: `Все обязательные темы "${level.name}" на 100%`,
      levelId: level.id,
      directionId: levelDirectionId(level),
      matches: (a) =>
        a.type === "grade_base_complete" && a.metadata?.level_id === level.id,
    });

    defs.push({
      id: `grade-complete:${level.id}`,
      type: "grade_complete",
      title: `Полный грейд: ${level.name}`,
      icon: "💠",
      condition: `Все темы "${level.name}" на 100%`,
      levelId: level.id,
      directionId: levelDirectionId(level),
      matches: (a) =>
        a.type === "grade_complete" && a.metadata?.level_id === level.id,
    });

    defs.push({
      id: `level-master:${level.id}`,
      type: "level_master",
      title: `Прогресс грейда: ${level.name}`,
      icon: "🏆",
      condition: `Освоение навыков "${level.name}" по тирам`,
      levelId: level.id,
      directionId: levelDirectionId(level),
      matches: (a) =>
        a.type === "level_master" && a.metadata?.level_id === level.id,
    });
  });

  categories.forEach((cat) => {
    defs.push({
      id: `category-perfect:${cat.id}`,
      type: "category_perfect",
      title: cat.name,
      icon: "⭐",
      condition: "Все скиллы раздела на 100%",
      levelId: cat.levelId,
      matches: (a) =>
        a.type === "category_perfect" && a.metadata?.category_id === cat.id,
    });
  });

  curriculumThemes.forEach((theme) => {
    defs.push({
      id: `theme-master:${theme.id}`,
      type: "theme_master",
      title: `Тема: ${theme.name}`,
      icon: "📘",
      condition: "Все скиллы темы на 100%",
      directionId: theme.directionId,
      skillIds: theme.skillIds,
      matches: (a) =>
        a.type === "theme_master" && a.metadata?.theme_id === theme.id,
    });
  });

  directions.forEach((direction) => {
    defs.push({
      id: `track-complete:${direction.id}`,
      type: "track_complete",
      title: `Направление: ${direction.name}`,
      icon: "🧭",
      condition: "Все навыки направления на 100%",
      directionId: direction.id,
      matches: (a) =>
        a.type === "track_complete" && a.metadata?.direction_id === direction.id,
    });
  });

  defs.push({
    id: "path-complete",
    type: "path_complete",
    title: "Путь пройден",
    icon: "🌟",
    condition: "Все уровни пройдены на 100%",
    matches: (a) => a.type === "path_complete",
  });

  STREAK_ACHIEVEMENT_DAYS.forEach((days) => {
    defs.push({
      id: `streak:${days}`,
      type: `streak_${days}`,
      title: `Стрик ${days} дней`,
      icon: days >= 100 ? "🌋" : "🔥",
      condition: `Занимайся ${days} дней подряд`,
      matches: (a) => a.type === `streak_${days}`,
    });
  });

  return defs;
}
