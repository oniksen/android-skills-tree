import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { categories } from "./categories";
import { levels } from "./levels";
import { getSkillsByLevelId, skills } from "./skills";

// `requiredForLevelUp` is the knowledge gate for the next grade and, for the
// final grade, the core set shown as solid nodes in the roadmap. A grade that
// loses its required skills falls back to "everything is optional", which is
// exactly the regression this floor guards against.
const MIN_REQUIRED_SHARE = 0.3;

describe("обязательные навыки грейдов", () => {
  it.each(levels)(
    "$name: минимум 30% навыков грейда обязательны",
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
});

describe("якоря разделов учебных материалов", () => {
  it("у каждого навыка Junior есть якорь раздела", () => {
    const juniorIds = getSkillsByLevelId("junior").map((skill) => skill.id);
    const anchoredIds = skills
      .filter((skill) => skill.studyAnchor)
      .map((skill) => skill.id)
      .sort();

    expect(anchoredIds).toEqual([...juniorIds].sort());
  });

  it("якорь каждого навыка существует в его учебном материале", () => {
    for (const skill of skills) {
      if (!skill.studyAnchor) continue;

      const category = categories.find((c) => c.id === skill.categoryId);
      const materialId = skill.studyMaterial ?? category?.studyMaterial;
      expect(
        materialId,
        `навык без учебного материала: ${skill.id}`,
      ).toBeDefined();

      const materialPath = path.resolve(
        __dirname,
        `../../content/study-materials/${category?.levelId}/${materialId}.md`,
      );
      const content = fs.readFileSync(materialPath, "utf8");

      expect(
        content,
        `навык ${skill.id}: в ${materialId}.md нет раздела #${skill.studyAnchor}`,
      ).toMatch(new RegExp(`^##\\s.*\\{#${skill.studyAnchor}\\}`, "m"));
    }
  });
});
