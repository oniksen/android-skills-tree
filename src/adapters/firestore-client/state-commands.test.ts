import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  setDoc: vi.fn(),
  runTransaction: vi.fn(),
  serverTimestamp: vi.fn(() => "SERVER_TS"),
  ensureUserState: vi.fn().mockResolvedValue({}),
  normalizeUserState: vi.fn((value: unknown) => value ?? {}),
  computeLessonToggle: vi.fn(),
  buyItem: vi.fn(),
  syncStreak: vi.fn(),
  applyAutoFreezesOnce: vi.fn(),
  checkLevelUp: vi.fn(),
  readAssessmentMap: vi.fn(),
  backfillTotalScore: vi.fn(),
  checkAchievements: vi.fn(),
  checkAchievementsOnce: vi.fn(),
}));

vi.mock("firebase/firestore", () => ({
  doc: vi.fn(() => ({ path: "state" })),
  setDoc: mocks.setDoc,
  runTransaction: mocks.runTransaction,
  serverTimestamp: mocks.serverTimestamp,
}));

vi.mock("@/lib/firebase", () => ({ db: { name: "mock-db" } }));
vi.mock("@/adapters/firestore-client/state", () => ({
  ensureUserState: mocks.ensureUserState,
  normalizeUserState: mocks.normalizeUserState,
}));
vi.mock("@/adapters/firestore-client/currency-commands", () => ({ buyItem: mocks.buyItem }));
vi.mock("@/adapters/firestore-client/streak-commands", () => ({
  syncStreak: mocks.syncStreak,
  applyAutoFreezesOnce: mocks.applyAutoFreezesOnce,
}));
vi.mock("@/core/use-cases/compute-lesson-toggle", () => ({
  computeLessonToggle: mocks.computeLessonToggle,
}));
vi.mock("@/adapters/firestore-client/achievement-commands", () => ({
  backfillTotalScore: mocks.backfillTotalScore,
  checkAchievements: mocks.checkAchievements,
  checkAchievementsOnce: mocks.checkAchievementsOnce,
  checkLevelUp: mocks.checkLevelUp,
  readAssessmentMap: mocks.readAssessmentMap,
  toggleProjectCompletion: vi.fn(),
}));
vi.mock("@/shared/lib/firestore-metrics", () => ({ recordWrite: vi.fn() }));

import { createStateCommands } from "./state-commands";

const commands = createStateCommands();

describe("StateCommands adapter", () => {
  it("patchProgress пишет в документ состояния с merge", async () => {
    mocks.setDoc.mockClear();
    await commands.patchProgress("u1", { totalScore: 12 });

    expect(mocks.ensureUserState).toHaveBeenCalledWith("u1");
    expect(mocks.setDoc).toHaveBeenCalledWith(
      { path: "state" },
      { progress: { totalScore: 12 } },
      { merge: true },
    );
  });

  it("toggleSubtopic применяет весь план одной транзакцией и одной записью", async () => {
    const set = vi.fn();
    mocks.runTransaction.mockImplementation(
      async (_db: unknown, cb: (tx: unknown) => unknown) =>
        cb({
          get: vi.fn().mockResolvedValue({ data: () => ({ assessments: {} }) }),
          set,
        }),
    );

    mocks.computeLessonToggle.mockReturnValue({
      result: {
        nextValue: true,
        nextSubtopics: { a: true },
        newScore: 10,
        complete: true,
        justCompleted: true,
        completionChanged: true,
        awarded: 5,
        nextCurrency: { balance: 5, items: {}, updatedAt: new Date() },
        levelUp: { fromLevel: "Junior", toLevel: "Middle", score: 10 },
      },
      state: {
        assessments: {
          s1: { score: 10, subtopics: { a: true }, updatedAt: new Date() },
        },
        progress: {
          currentLevelId: "middle",
          unlockedLevelIds: ["junior", "middle"],
          totalScore: 10,
        },
        achievements: {
          "level_master::junior": {
            id: "level_master::junior",
            type: "level_master",
            metadata: { level_id: "junior" },
            achievedAt: new Date(),
          },
        },
        streak: {
          activeDays: ["2026-01-15"],
          frozenDays: [],
          lastActiveDate: "2026-01-15",
          currentStreak: 1,
          longestStreak: 1,
          updatedAt: new Date(),
        },
        currency: { balance: 5, items: {}, updatedAt: new Date() },
      },
      streakChanged: true,
      addedAchievementKeys: ["level_master::junior"],
    });

    const result = await commands.toggleSubtopic("u1", "s1", "a");

    expect(result.levelUp).toEqual({
      fromLevel: "Junior",
      toLevel: "Middle",
      score: 10,
    });
    expect(set).toHaveBeenCalledTimes(1);

    const [, patch, options] = set.mock.calls[0];
    expect(options).toEqual({ merge: true });
    expect(patch.assessments.s1).toMatchObject({
      score: 10,
      subtopics: { a: true },
      updatedAt: "SERVER_TS",
    });
    expect(patch.progress.currentLevelId).toBe("middle");
    expect(patch.achievements["level_master::junior"].achievedAt).toBe("SERVER_TS");
    expect(patch.streak.updatedAt).toBe("SERVER_TS");
    expect(patch.currency).toMatchObject({ balance: 5, updatedAt: "SERVER_TS" });
  });

  it("toggleSubtopic не пишет стрик и валюту, если они не изменились", async () => {
    const set = vi.fn();
    mocks.runTransaction.mockImplementation(
      async (_db: unknown, cb: (tx: unknown) => unknown) =>
        cb({
          get: vi.fn().mockResolvedValue({ data: () => ({ assessments: {} }) }),
          set,
        }),
    );

    mocks.computeLessonToggle.mockReturnValue({
      result: {
        nextValue: false,
        nextSubtopics: { a: false },
        newScore: 0,
        complete: false,
        justCompleted: false,
        completionChanged: false,
        awarded: 0,
        levelUp: null,
      },
      state: {
        assessments: { s1: { score: 0, subtopics: { a: false }, updatedAt: new Date() } },
        progress: { currentLevelId: "junior", unlockedLevelIds: ["junior"], totalScore: 0 },
        achievements: {},
        streak: {
          activeDays: [],
          frozenDays: [],
          lastActiveDate: "",
          currentStreak: 0,
          longestStreak: 0,
          updatedAt: new Date(),
        },
        currency: { balance: 0, items: {}, updatedAt: new Date() },
      },
      streakChanged: false,
      addedAchievementKeys: [],
    });

    await commands.toggleSubtopic("u1", "s1", "a");

    const [, patch] = set.mock.calls[0];
    expect(patch).not.toHaveProperty("streak");
    expect(patch).not.toHaveProperty("currency");
  });

  it("делегирует команды достижений адаптеру", async () => {
    mocks.checkLevelUp.mockResolvedValue({ fromLevel: "Junior", toLevel: "Middle", score: 1 });
    await expect(commands.checkLevelUp()).resolves.toEqual({
      fromLevel: "Junior",
      toLevel: "Middle",
      score: 1,
    });
    expect(mocks.checkLevelUp).toHaveBeenCalledTimes(1);
  });
});
