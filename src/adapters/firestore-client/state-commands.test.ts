import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  setDoc: vi.fn(),
  runTransaction: vi.fn(),
  serverTimestamp: vi.fn(() => "SERVER_TS"),
  ensureUserState: vi.fn().mockResolvedValue({}),
  normalizeUserState: vi.fn((value: unknown) => value ?? {}),
  calcSkillScore: vi.fn(() => 10),
  calcTotalScore: vi.fn(() => 10),
  computeAssessmentToggle: vi.fn(() => ({
    nextSubtopics: { a: true },
    nextValue: true,
    complete: true,
    justCompleted: true,
    completionChanged: true,
    awarded: 5,
  })),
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
vi.mock("@/core/domain/scoring", () => ({
  calcSkillScore: mocks.calcSkillScore,
  calcTotalScore: mocks.calcTotalScore,
}));
vi.mock("@/core/use-cases/compute-assessment-toggle", () => ({
  computeAssessmentToggle: mocks.computeAssessmentToggle,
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

  it("toggleSubtopic сохраняет сабтопики, очки и награду одним обновлением", async () => {
    const set = vi.fn();
    mocks.runTransaction.mockImplementation(
      async (_db: unknown, cb: (tx: unknown) => unknown) =>
        cb({
          get: vi.fn().mockResolvedValue({ data: () => ({ assessments: {} }) }),
          set,
        }),
    );

    const result = await commands.toggleSubtopic("u1", "s1", "a");

    expect(result).toMatchObject({
      newScore: 10,
      awarded: 5,
      nextSubtopics: { a: true },
    });
    expect(set).toHaveBeenCalledWith(
      { path: "state" },
      expect.objectContaining({
        assessments: { s1: { score: 10, subtopics: { a: true }, updatedAt: "SERVER_TS" } },
        progress: { totalScore: 10 },
      }),
      { merge: true },
    );
    expect(set.mock.calls[0][1].currency.balance).toBe(5);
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
