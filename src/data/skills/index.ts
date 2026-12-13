/** @deprecated Use `../topics` (Topic) instead. */
import {
  topics,
  getTopicById,
  getTopicsByModuleId,
  getTopicsByLevelId,
  getTopicsByTrackId,
} from "../topics";
import type { Topic } from "../topics";
import type { Skill } from "./types";

export type { Skill, Difficulty } from "./types";

function toSkill(t: Topic): Skill {
  return {
    id: t.id,
    categoryId: t.moduleId,
    name: t.title,
    description: t.description,
    subtopics: t.lessons,
    difficulty: t.difficulty,
    sortOrder: t.order,
    requiredForLevelUp: t.requiredForLevelUp,
  };
}

/** @deprecated Use topics. */
export const skills: Skill[] = topics.map(toSkill);

/** @deprecated Use getTopicsByModuleId. */
export function getSkillsByCategoryId(categoryId: string): Skill[] {
  return getTopicsByModuleId(categoryId).map(toSkill);
}

/** @deprecated Use getTopicById. */
export function getSkillById(id: string): Skill | undefined {
  const t = getTopicById(id);
  return t ? toSkill(t) : undefined;
}

/** @deprecated Use getTopicsByLevelId. */
export function getSkillsByLevelId(levelId: string): Skill[] {
  return getTopicsByLevelId(levelId).map(toSkill);
}

/** @deprecated Use getTopicsByTrackId. */
export function getSkillsByDirectionId(directionId: string): Skill[] {
  return getTopicsByTrackId(directionId).map(toSkill);
}
