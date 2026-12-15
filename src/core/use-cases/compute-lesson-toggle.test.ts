import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Category } from "@/data/categories";
import type { Level } from "@/data/levels";
import type { Skill } from "@/data/skills/types";
import type { UserState } from "@/types";

const mocks = vi.hoisted(() => ({
  toggle: vi.fn(),
  skillScore: vi.fn(),
  totalScore: vi.fn(),
  isComplete: vi.fn(),
  evaluate: vi.fn(),
}));

vi.mock("@/core/use-cases/compute-assessment-toggle", () => ({
  computeAssessmentToggle: mocks.toggle,
}));

vi.mock("@/core/domain/scoring", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/core/domain/scoring")>();
  return {
    ...actual,
    calcSkillScore: mocks.skillScore,
    calcTotalScore: mocks.totalScore,
    isSkillComplete: mocks.isComplete,
  };
});

vi.mock("@/core/domain/achievement-conditions", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/core/domain/achievement-conditions")>();
  return { ...actual, evaluateAchievements: mocks.evaluate };
});

import { computeLessonToggle } from "./compute-lesson-toggle";

const levels = [
  { id: "junior", slug: "junior", name: "Junior", levelOrder: 1, directionId: "android", requiredProjectCount: 0 },
  { id: "middle", slug: "middle", name: "Middle", levelOrder: 2, directionId: "android", requiredProjectCount: 0 },
] as unknown as Level[];

const categories = [
  { id: "cat-1", levelId: "junior", name: "Cat 1" },
] as unknown as Category[];

const skills = [
  { id: "s1", categoryId: "cat-1", requiredForLevelUp: true, subtopics: ["a"] },
] as unknown as Skill[];

const NOW = new Date("2026-01-15T10:00:00.000Z");
const TODAY = "2026-01-15";

function makeState(overrides: Partial<UserState> = {}): UserState {
  return {
    schemaVersion: 2,
    progress: { currentLevelId: "junior", unlockedLevelIds: ["junior"], totalScore: 0 },
    assessments: {},
    projects: {},
    achievements: {},
    currency: { balance: 0, items: {}, updatedAt: NOW },
    streak: {
      activeDays: [],
      frozenDays: [],
      lastActiveDate: "",
      currentStreak: 0,
      longestStreak: 0,
      updatedAt: NOW,
    },
    settings: { maxDailyQuestions: 5, updatedAt: NOW },
    ...overrides,
  };
}

function toggleResult(overrides: Record<string, unknown> = {}) {
  return {
    nextSubtopics: { a: true },
    nextValue: true,
    complete: true,
    justCompleted: true,
    completionChanged: true,
    awarded: 5,
    ...overrides,
  };
}

function run(state = makeState()) {
  return computeLessonToggle({
    state,
    skillId: "s1",
    subtopicName: "a",
    today: TODAY,
    levels,
    categories,
    skills,
  });
}

describe("computeLessonToggle", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.skillScore.mockReturnValue(10);
    mocks.totalScore.mockReturnValue(10);
    mocks.isComplete.mockImplementation(
      (_skillId: string, subtopics?: Record<string, boolean>) => Boolean(subtopics?.a),
    );
    mocks.toggle.mockReturnValue(toggleResult());
    mocks.evaluate.mockReturnValue([]);
  });

  it("объединяет урок, кристаллы, стрик, level-up и достижения в один план", () => {
    mocks.evaluate.mockReturnValue([
      { type: "level_master", metadata: { level_id: "junior" } },
    ]);

    const plan = run();

    expect(plan.result).toMatchObject({
      nextValue: true,
      nextSubtopics: { a: true },
      newScore: 10,
      awarded: 5,
    });
    expect(plan.result.nextCurrency?.balance).toBe(5);
    expect(plan.state.assessments.s1).toMatchObject({ score: 10, subtopics: { a: true } });
    expect(plan.state.progress.totalScore).toBe(10);
    expect(plan.state.streak.activeDays).toContain(TODAY);
    expect(plan.streakChanged).toBe(true);
    expect(plan.state.achievements["level_master::junior"]).toBeDefined();
    expect(plan.addedAchievementKeys).toContain("level_master::junior");
  });

  it("поднимает уровень в той же операции, если грейд закрыт", () => {
    const plan = run();

    expect(plan.result.levelUp).toEqual({
      fromLevel: "Junior",
      toLevel: "Middle",
      score: 10,
    });
    expect(plan.state.progress.currentLevelId).toBe("middle");
    expect(plan.state.progress.unlockedLevelIds).toContain("middle");
  });

  it("не пересчитывает достижения, если ничего значимого не изменилось", () => {
    mocks.toggle.mockReturnValue(
      toggleResult({
        nextSubtopics: { a: false },
        nextValue: false,
        complete: false,
        justCompleted: false,
        completionChanged: false,
        awarded: 0,
      }),
    );

    const plan = run();

    expect(mocks.evaluate).not.toHaveBeenCalled();
    expect(plan.addedAchievementKeys).toEqual([]);
    expect(plan.result.levelUp).toBeNull();
  });

  it("не синхронизирует стрик повторно, если сегодняшний день уже покрыт", () => {
    const state = makeState({
      streak: {
        activeDays: [TODAY],
        frozenDays: [],
        lastActiveDate: TODAY,
        currentStreak: 1,
        longestStreak: 1,
        updatedAt: NOW,
      },
    });

    const plan = run(state);

    expect(plan.state.streak.activeDays).toEqual([TODAY]);
    expect(plan.streakChanged).toBe(false);
  });

  it("удаляет достижение, которое больше не заработано после снятия урока", () => {
    const state = makeState({
      achievements: {
        "level_master::junior": {
          id: "level_master::junior",
          type: "level_master",
          metadata: { level_id: "junior" },
          achievedAt: NOW,
        },
      },
    });
    mocks.toggle.mockReturnValue(
      toggleResult({
        nextSubtopics: { a: false },
        nextValue: false,
        complete: false,
        justCompleted: false,
        completionChanged: true,
        awarded: 0,
      }),
    );

    const plan = run(state);

    expect(plan.state.achievements).toEqual({});
  });

  it("не трогает валюту, если награда не начислена", () => {
    mocks.toggle.mockReturnValue(toggleResult({ awarded: 0 }));

    const plan = run();

    expect(plan.result.nextCurrency).toBeUndefined();
    expect(plan.state.currency.balance).toBe(0);
  });
});
