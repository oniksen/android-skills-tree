export {
  levels,
  getLevelBySlug,
  getLevelById,
  getLevelByDirectionAndSlug,
  getLevelsByDirection,
  levelDirectionId,
} from "./levels";
export type { Level } from "./levels";

export { directions, getDirectionById, DEFAULT_DIRECTION_ID } from "./directions";
export type { Direction } from "./directions";

export { tracks, getTrackById, DEFAULT_TRACK_ID } from "./tracks";
export type { Track } from "./tracks";

export { categories, getCategoriesByLevelId, getCategoryById } from "./categories";
export type { Category } from "./categories";

export { modules, getModulesByLevelId, getModuleById } from "./modules";
export type { Module } from "./modules";

export {
  skills,
  getSkillsByCategoryId,
  getSkillById,
  getSkillsByLevelId,
  getSkillsByDirectionId,
} from "./skills";
export type { Skill, Difficulty } from "./skills";

export {
  topics,
  getTopicsByModuleId,
  getTopicById,
  getTopicsByLevelId,
  getTopicsByTrackId,
} from "./topics";
export type { Topic } from "./topics";

export {
  curriculumNodes,
  getCurriculumNodeById,
  getCurriculumNodesByTopicId,
  getCurriculumNodesByTrackId,
} from "./curriculum-nodes";
export type { CurriculumNode } from "./curriculum-nodes";

export {
  questions,
  getQuestionsByTopicId,
  getQuestionLevelCounts,
  getTotalQuestions,
  QUESTION_TYPE_LABEL,
  getQuestionTypeLabel,
} from "./questions";
export type { Question, QuestionType } from "./questions";

export { projects, getProjectsByLevelId, getProjectById } from "./projects";
export type { Project } from "./projects";

export {
  quizQuestionsBySkill,
  allQuizQuestions,
  getQuizQuestionsBySkill,
} from "./quiz-questions";
export type { QuizQuestion } from "./quiz-questions";

import { categories } from "./categories";
import {
  getLevelByDirectionAndSlug,
  getLevelsByDirection,
  levels,
} from "./levels";
import { projects } from "./projects";
import { getSkillsByDirectionId, skills } from "./skills";

export function getLevelWithDetails(slug: string, directionId = "android") {
  const level = getLevelByDirectionAndSlug(directionId, slug);
  if (!level) return null;

  const levelCategories = categories
    .filter((c) => c.levelId === level.id)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((cat) => ({
      ...cat,
      skills: skills
        .filter((s) => s.categoryId === cat.id)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    }));

  const levelProjects = projects
    .filter((p) => p.levelId === level.id)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return {
    ...level,
    categories: levelCategories,
    projects: levelProjects,
  };
}

export function getDirectionLevels(directionId: string) {
  return getLevelsByDirection(directionId);
}

export function getDirectionSkills(directionId: string) {
  return getSkillsByDirectionId(directionId);
}

export function getDefaultLevelForDirection(directionId: string) {
  return getLevelsByDirection(directionId)[0] ?? levels[0];
}
