import { describe, expect, it, vi } from "vitest";
import type { Level } from "@/data/levels";
import type { Category } from "@/data/categories";
import type { Skill } from "@/data/skills/types";
import type { UserState } from "@/types";

const complete = vi.fn((_skillId: string, subtopics?: Record<string, boolean>) =>
  Boolean(subtopics?.done),
);
const score = vi.fn(() => 42);

vi.mock("@/core/domain/scoring", () => ({
  isSkillComplete: (...args: Parameters<typeof complete>) => complete(...args),
  calcTotalScore: (...args: Parameters<typeof score>) => score(...args),
}));

import { checkLevelUpEligibility } from "./check-level-up";

const levels = [
  { id: "junior", name: "Junior", requiredProjectCount: 2 },
  { id: "middle", name: "Middle", requiredProjectCount: 2 },
] as Level[];
const categories = [{ id: "c1", levelId: "junior" }] as Category[];
const skills = [
  { id: "s1", categoryId: "c1", requiredForLevelUp: true },
  { id: "s2", categoryId: "c1", requiredForLevelUp: false },
] as Skill[];

function state(assessments: Record<string, { subtopics?: Record<string, boolean> }>, completedProjects: number): UserState {
  return {
    schemaVersion: 1,
    progress: {
      currentLevelId: "junior",
      unlockedLevelIds: ["junior"],
      totalScore: 0,
    },
    assessments,
    projects: Object.fromEntries(
      Array.from({ length: completedProjects }, (_, i) => [
        `p${i}`,
        { projectId: `p${i}`, completed: true, completedAt: null },
      ]),
    ),
    achievements: {},
    currency: { balance: 0, items: {}, claimedSkills: {} },
    streak: { activeDays: [], frozenDays: [], currentStreak: 0, longestStreak: 0 },
    settings: { maxDailyQuestions: 5 },
  } as unknown as UserState;
}

describe("checkLevelUpEligibility", () => {
  it("возвращает следующий уровень, когда обязательные навыки и проекты закрыты", () => {
    const result = checkLevelUpEligibility({
      state: state({ s1: { subtopics: { done: true } } }, 2),
      levels,
      categories,
      skills,
    });
    expect(result).toMatchObject({ nextLevel: { id: "middle" }, totalScore: 42 });
  });

  it("не открывает уровень, если обязательный навык не закрыт", () => {
    expect(
      checkLevelUpEligibility({ state: state({}, 2), levels, categories, skills }),
    ).toBeNull();
  });

  it("не открывает уровень, если не хватает проектов", () => {
    expect(
      checkLevelUpEligibility({
        state: state({ s1: { subtopics: { done: true } } }, 1),
        levels,
        categories,
        skills,
      }),
    ).toBeNull();
  });

  it("последний уровень не имеет следующего", () => {
    const seniorState = state({ s1: { subtopics: { done: true } } }, 2);
    seniorState.progress.currentLevelId = "middle";
    expect(
      checkLevelUpEligibility({ state: seniorState, levels, categories, skills }),
    ).toBeNull();
  });

  it("нет состояния — нет решения", () => {
    expect(checkLevelUpEligibility({ state: null, levels, categories, skills })).toBeNull();
  });
});
