import { categories } from "../categories";
import { levels } from "../levels";

import { juniorSkills } from "./junior";
import { middleSkills } from "./middle";
import { seniorSkills } from "./senior";
import { curriculumGapSkills } from "./curriculum-gaps";
import { kmpSkills } from "./kmp";
import { graphicsSkills } from "./graphics";
import { hardwareSkills } from "./hardware";
import { enterpriseSkills } from "./enterprise";
import { form_factorsSkills } from "./form_factors";

import type { Skill } from "./types";

export type { Skill, Difficulty } from "./types";

export const skills: Skill[] = [
  ...juniorSkills,
  ...middleSkills,
  ...seniorSkills,
  ...curriculumGapSkills,
  ...kmpSkills,
  ...graphicsSkills,
  ...hardwareSkills,
  ...enterpriseSkills,
  ...form_factorsSkills,
];

export function getSkillsByCategoryId(categoryId: string): Skill[] {
  return skills
    .filter((skill) => skill.categoryId === categoryId)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getSkillById(id: string): Skill | undefined {
  return skills.find((skill) => skill.id === id);
}

export function getSkillsByLevelId(levelId: string): Skill[] {
  const levelCategoryIds = categories
    .filter((category) => category.levelId === levelId)
    .map((category) => category.id);
  return skills.filter((skill) => levelCategoryIds.includes(skill.categoryId));
}

export function getSkillsByDirectionId(directionId: string): Skill[] {
  const levelIds = new Set(
    categories
      .filter((category) => {
        const level = levels.find((item) => item.id === category.levelId);
        return (level?.directionId ?? "android") === directionId;
      })
      .map((category) => category.levelId),
  );
  return skills.filter((skill) => {
    const category = categories.find((item) => item.id === skill.categoryId);
    return category ? levelIds.has(category.levelId) : false;
  });
}
