import { describe, expect, it } from "vitest";
import type { AssessmentData } from "@/types";
import {
  getContinueLearningTarget,
  type ContinueLearningSkill,
} from "./dashboard-focus";

const skills: ContinueLearningSkill[] = [
  {
    id: "a",
    name: "Переменные",
    categoryId: "cat",
    subtopics: ["a1", "a2", "a3"],
    sortOrder: 1,
    requiredForLevelUp: true,
  },
  {
    id: "b",
    name: "Типы данных",
    categoryId: "cat",
    subtopics: ["b1", "b2"],
    sortOrder: 2,
    requiredForLevelUp: false,
  },
];

const categoryNames = { cat: "Основы программирования" };

describe("getContinueLearningTarget", () => {
  it("prefers an in-progress skill over a more recently updated completed one", () => {
    const assessmentMap: Record<string, AssessmentData> = {
      a: {
        score: 2,
        subtopics: { a1: true, a2: true },
        updatedAt: new Date("2026-11-20T00:00:00Z"),
      },
      b: {
        score: 2,
        subtopics: { b1: true, b2: true },
        updatedAt: new Date("2026-11-27T00:00:00Z"),
      },
    };

    expect(
      getContinueLearningTarget({ skills, categoryNames, assessmentMap }),
    ).toMatchObject({
      skillId: "a",
      categoryName: "Основы программирования",
      subtopicsDone: 2,
      subtopicsTotal: 3,
      percent: 67,
    });
  });

  it("uses the most recent update when several skills are in progress", () => {
    const assessmentMap: Record<string, AssessmentData> = {
      a: {
        score: 1,
        subtopics: { a1: true },
        updatedAt: new Date("2026-11-27T00:00:00Z"),
      },
      b: {
        score: 1,
        subtopics: { b1: true },
        updatedAt: new Date("2026-11-28T00:00:00Z"),
      },
    };

    expect(
      getContinueLearningTarget({ skills, categoryNames, assessmentMap })?.skillId,
    ).toBe("b");
  });

  it("falls back to the first required skill when nothing has been started", () => {
    expect(
      getContinueLearningTarget({ skills, categoryNames, assessmentMap: {} }),
    ).toMatchObject({ skillId: "a", subtopicsDone: 0 });
  });

  it("returns null when there are no skills", () => {
    expect(
      getContinueLearningTarget({
        skills: [],
        categoryNames,
        assessmentMap: {},
      }),
    ).toBeNull();
  });
});
