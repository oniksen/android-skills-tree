import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AssessmentData, ProjectProgress } from "@/types";
import { levels } from "@/data/levels";
import { getSkillsByLevelId } from "@/data/skills";

const mocks = vi.hoisted(() => ({
  doc: vi.fn(),
  setDoc: vi.fn(),
  serverTimestamp: vi.fn(() => "SERVER_TS"),
  readUserState: vi.fn(),
  ensureUserState: vi.fn(),
  updateUserProgress: vi.fn(),
  reconcileAchievements: vi.fn(),
  syncStreak: vi.fn(),
}));

vi.mock("firebase/firestore", () => ({
  doc: mocks.doc,
  setDoc: mocks.setDoc,
  serverTimestamp: mocks.serverTimestamp,
  runTransaction: vi.fn(),
}));

vi.mock("@/lib/firebase", () => ({
  auth: { currentUser: { uid: "user-1" } },
  db: { name: "mock-db" },
}));

vi.mock("@/adapters/firestore-client/state", () => ({
  readUserState: mocks.readUserState,
  ensureUserState: mocks.ensureUserState,
  normalizeUserState: (value: unknown) => value,
}));

vi.mock("@/adapters/firestore-client/state-queries", () => ({
  getUserProgress: vi.fn(),
  getProjectProgressMap: vi.fn(),
  updateUserProgress: mocks.updateUserProgress,
  reconcileAchievements: mocks.reconcileAchievements,
}));

vi.mock("@/adapters/firestore-client/streak-commands", () => ({
  getStreak: vi.fn().mockResolvedValue({ longestStreak: 0 }),
  syncStreak: mocks.syncStreak,
}));

import { toggleProjectCompletion } from "./achievement-commands";

const nextLevel = levels.find((level) => level.id === "middle")!;

function completedAssessments(): Record<string, AssessmentData> {
  return Object.fromEntries(
    getSkillsByLevelId("junior").map((skill) => [
      skill.id,
      { score: 1, subtopics: Object.fromEntries(skill.subtopics.map((st) => [st, true])) },
    ]),
  );
}

function completedProjects(count: number): Record<string, ProjectProgress> {
  return Object.fromEntries(
    Array.from({ length: count }, (_, i) => [
      `project-${i}`,
      { projectId: `project-${i}`, completed: true, completedAt: new Date(0) },
    ]),
  );
}

describe("toggleProjectCompletion", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.doc.mockReturnValue({ name: "doc-ref" });
    mocks.setDoc.mockResolvedValue(undefined);
    mocks.ensureUserState.mockResolvedValue({});
    mocks.updateUserProgress.mockResolvedValue(undefined);
    mocks.reconcileAchievements.mockResolvedValue({ added: 0, removed: 0, updated: 0 });
    mocks.syncStreak.mockResolvedValue(null);
  });

  it("levels up and awards achievements when the last required project is completed", async () => {
    mocks.readUserState.mockResolvedValue({
      progress: {
        currentLevelId: "junior",
        unlockedLevelIds: ["junior"],
        totalScore: 0,
      },
      assessments: completedAssessments(),
      projects: completedProjects(nextLevel.requiredProjectCount),
      achievements: {},
      streak: { longestStreak: 0 },
    });

    await toggleProjectCompletion("middle-project-last", true);

    expect(mocks.updateUserProgress).toHaveBeenCalledWith(
      "user-1",
      expect.objectContaining({ currentLevelId: "middle" }),
    );
    expect(mocks.reconcileAchievements).toHaveBeenCalled();
  });

  it("keeps the saved project when the level-up check fails", async () => {
    mocks.readUserState.mockRejectedValueOnce(new Error("firestore unavailable"));

    await expect(toggleProjectCompletion("middle-project-last", true)).resolves.toBeUndefined();

    expect(mocks.setDoc).toHaveBeenCalled();
    expect(mocks.updateUserProgress).not.toHaveBeenCalled();
  });

  it("does not level up when the project is unchecked", async () => {
    mocks.readUserState.mockResolvedValue({
      progress: {
        currentLevelId: "junior",
        unlockedLevelIds: ["junior"],
        totalScore: 0,
      },
      assessments: completedAssessments(),
      projects: completedProjects(nextLevel.requiredProjectCount),
      achievements: {},
      streak: { longestStreak: 0 },
    });

    await toggleProjectCompletion("middle-project-last", false);

    expect(mocks.updateUserProgress).not.toHaveBeenCalled();
  });
});
