import { describe, expect, it } from "vitest";
import { topics, getTopicsByModuleId, getTopicById, getTopicsByLevelId } from "./topics";
import { modules } from "./modules";
import { skills } from "./skills";
import { levels } from "./levels";
import { SKILL_TO_THEME_ID, THEME_TO_SKILL_IDS } from "./curriculum-map";
import { curriculumThemes } from "./themes";

const MIN_REQUIRED_SHARE = 0.3;

describe("topics", () => {
  it("keeps topic ids, preserves lesson text and the persisted progress contract", () => {
    expect(topics.length).toBe(skills.length);
    expect(new Set(topics.map((t) => t.id)).size).toBe(topics.length);
    expect(topics.every((t) => modules.some((m) => m.id === t.moduleId))).toBe(true);
    expect(modules.every((m) => getTopicsByModuleId(m.id).length > 0)).toBe(true);
    expect(getTopicById("junior-osnovy-perem")?.lessons).toContain("val vs var");
    const before = new Map(skills.map((s) => [s.id, s.subtopics]));
    for (const topic of topics) expect(topic.lessons).toEqual(before.get(topic.id));
  });

  it.each(levels)("$id: минимум 30% тем грейда обязательны", ({ id }) => {
    const gradeTopics = getTopicsByLevelId(id);
    const required = gradeTopics.filter((t) => t.requiredForLevelUp);
    expect(gradeTopics.length, `грейд ${id} без тем`).toBeGreaterThan(0);
    expect(required.length / gradeTopics.length).toBeGreaterThanOrEqual(MIN_REQUIRED_SHARE);
  });

  it("каждый модуль содержит хотя бы один обязательный Topic", () => {
    for (const m of modules) {
      const required = getTopicsByModuleId(m.id).filter((t) => t.requiredForLevelUp);
      expect(required.length, `модуль без обязательных тем: ${m.id}`).toBeGreaterThan(0);
    }
  });

  it("senior состоит только из обязательных тем", () => {
    for (const t of getTopicsByLevelId("senior")) expect(t.requiredForLevelUp, t.id).toBe(true);
  });

  it("curriculum map references existing topics of its own grade (pre-Task5 names)", () => {
    const topicIds = new Set(topics.map((t) => t.id));
    const levelById = new Map(levels.map((l) => [l.id, l]));
    const moduleById = new Map(modules.map((m) => [m.id, m]));
    for (const theme of curriculumThemes) {
      const mapped = THEME_TO_SKILL_IDS[theme.id] ?? [];
      expect(mapped.length, `тема без навыков: ${theme.id}`).toBeGreaterThan(0);
      for (const skillId of mapped) {
        expect(topicIds.has(skillId), `${theme.id}: неизвестный навык ${skillId}`).toBe(true);
        const topic = topics.find((t) => t.id === skillId)!;
        const mod = moduleById.get(topic.moduleId)!;
        const level = levelById.get(mod.levelId)!;
        expect(level.slug, `${theme.id}: ${skillId} не в своём грейде`).toBe(theme.grade);
        expect(level.directionId ?? "android").toBe(theme.directionId);
      }
    }
    for (const topic of topics) {
      expect(SKILL_TO_THEME_ID[topic.id], `навык без темы: ${topic.id}`).toBeDefined();
    }
  });
});
