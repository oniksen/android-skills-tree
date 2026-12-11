import { describe, expect, it } from "vitest";
import { categories } from "./categories";
import { directions } from "./directions";
import { getLevelsByDirection, levels } from "./levels";
import { getSkillsByLevelId, skills } from "./skills";
import { SKILL_TO_THEME_ID, THEME_TO_SKILL_IDS } from "./curriculum-map";
import { curriculumThemes } from "./themes";

// `requiredForLevelUp` is the knowledge gate for the next grade and, for the
// final grade, the core set shown as solid nodes in the roadmap. A grade that
// loses its required skills falls back to "everything is optional", which is
// exactly the regression this floor guards against.
const MIN_REQUIRED_SHARE = 0.3;

describe("обязательные навыки грейдов", () => {
  it.each(levels)(
    "$id: минимум 30% навыков грейда обязательны",
    ({ id }) => {
      const gradeSkills = getSkillsByLevelId(id);
      const required = gradeSkills.filter((skill) => skill.requiredForLevelUp);

      expect(gradeSkills.length, `грейд ${id} без навыков`).toBeGreaterThan(0);
      expect(
        required.length / gradeSkills.length,
        `грейд ${id}: обязательно ${required.length} из ${gradeSkills.length}`,
      ).toBeGreaterThanOrEqual(MIN_REQUIRED_SHARE);
    },
  );

  it("каждая категория содержит хотя бы один обязательный навык", () => {
    for (const category of categories) {
      const required = skills.filter(
        (skill) => skill.categoryId === category.id && skill.requiredForLevelUp,
      );

      expect(
        required.length,
        `категория без обязательных навыков: ${category.id}`,
      ).toBeGreaterThan(0);
    }
  });

  it("senior состоит только из базовых навыков", () => {
    for (const skill of getSkillsByLevelId("senior")) {
      expect(skill.requiredForLevelUp, skill.id).toBe(true);
    }
  });
});

describe("направления", () => {
  it("у каждого направления три грейда", () => {
    for (const direction of directions) {
      const directionLevels = getLevelsByDirection(direction.id);
      expect(directionLevels.map((level) => level.levelOrder)).toEqual([1, 2, 3]);
    }
  });

  it("у каждого грейда направления есть категория и навыки", () => {
    for (const direction of directions) {
      for (const level of getLevelsByDirection(direction.id)) {
        const levelCategories = categories.filter(
          (category) => category.levelId === level.id,
        );
        expect(levelCategories.length, level.id).toBeGreaterThan(0);
        expect(getSkillsByLevelId(level.id).length, level.id).toBeGreaterThan(0);
      }
    }
  });
});

describe("карта соответствия тем и навыков", () => {
  it("каждая тема ссылается на существующие навыки своего грейда", () => {
    const skillIds = new Set(skills.map((skill) => skill.id));
    const levelById = new Map(levels.map((level) => [level.id, level]));
    const categoryById = new Map(categories.map((category) => [category.id, category]));

    for (const theme of curriculumThemes) {
      const mapped = THEME_TO_SKILL_IDS[theme.id] ?? [];
      expect(mapped.length, `тема без навыков: ${theme.id}`).toBeGreaterThan(0);

      for (const skillId of mapped) {
        expect(skillIds.has(skillId), `${theme.id}: неизвестный навык ${skillId}`).toBe(true);
        const skill = skills.find((item) => item.id === skillId)!;
        const category = categoryById.get(skill.categoryId)!;
        const level = levelById.get(category.levelId)!;
        expect(skill.categoryId, `${theme.id}: навык без категории`).toBeDefined();
        expect(level.slug, `${theme.id}: ${skillId} не в своём грейде`).toBe(theme.grade);
        expect(level.directionId ?? "android").toBe(theme.directionId);
      }
    }
  });

  it("каждый навык принадлежит ровно одной теме", () => {
    for (const skill of skills) {
      expect(SKILL_TO_THEME_ID[skill.id], `навык без темы: ${skill.id}`).toBeDefined();
    }
  });

  it("темы не дублируют навыки между собой без причины", () => {
    for (const [themeId, skillIds] of Object.entries(THEME_TO_SKILL_IDS)) {
      expect(new Set(skillIds).size, themeId).toBe(skillIds.length);
    }
  });
});
