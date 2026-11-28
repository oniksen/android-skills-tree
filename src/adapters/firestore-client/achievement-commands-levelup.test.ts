import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AssessmentData, ProjectProgress } from "@/types";
import type { Skill } from "@/data/skills";
import { getSkillsByLevelId } from "@/data/skills";

const mocks = vi.hoisted(() => ({
  doc: vi.fn(),
  setDoc: vi.fn(),
  updateUserProgress: vi.fn(),
  reconcileAchievements: vi.fn(),
  readUserState: vi.fn(),
  ensureUserState: vi.fn(),
  syncStreak: vi.fn(),
}));

vi.mock("firebase/firestore", () => ({
  doc: mocks.doc,
  setDoc: mocks.setDoc,
  runTransaction: vi.fn(),
}));

vi.mock("@/lib/firebase", () => ({
  auth: { currentUser: { uid: "user-1" } },
  db: { name: "mock-db" },
}));

vi.mock("@/adapters/firestore-client/state-queries", () => ({
  getUserProgress: vi.fn(),
  updateUserProgress: mocks.updateUserProgress,
  getProjectProgressMap: vi.fn(),
  reconcileAchievements: mocks.reconcileAchievements,
}));

vi.mock("@/adapters/firestore-client/streak-commands", () => ({
  getStreak: vi.fn().mockResolvedValue(null),
  syncStreak: mocks.syncStreak,
}));

vi.mock("@/adapters/firestore-client/state", () => ({
  readUserState: mocks.readUserState,
  ensureUserState: mocks.ensureUserState,
}));

const JUNIOR = "junior";

function completedSkill(skill: Skill): AssessmentData {
  return {
    score: 1,
    subtopics: Object.fromEntries(skill.subtopics.map((name) => [name, true])),
  };
}

function completedAssessments(levelId: string): Record<string, AssessmentData> {
  return Object.fromEntries(
    getSkillsByLevelId(levelId).map((skill) => [skill.id, completedSkill(skill)]),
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

import { checkLevelUp } from "./achievement-commands";

function setState(currentLevelId: string, assessments: Record<string, AssessmentData>, projects: Record<string, ProjectProgress>) {
  mocks.readUserState.mockResolvedValue({
    progress: { currentLevelId, unlockedLevelIds: ["junior"], totalScore: 0 },
    assessments,
    projects,
    achievements: {},
    streak: { longestStreak: 0 },
  });
}

describe("checkLevelUp (adapter)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.doc.mockReturnValue({ name: "doc-ref" });
    mocks.setDoc.mockResolvedValue(undefined);
    mocks.updateUserProgress.mockResolvedValue(undefined);
    mocks.reconcileAchievements.mockResolvedValue({ added: 0, removed: 0, updated: 0 });
  });

  it("не повышает на последнем грейде", async () => {
    setState("senior", completedAssessments("senior"), completedProjects(10));
    expect(await checkLevelUp()).toBeNull();
    expect(mocks.updateUserProgress).not.toHaveBeenCalled();
  });

  it("не повышает, если обязательный навык не закрыт", async () => {
    setState(JUNIOR, {}, completedProjects(10));
    expect(await checkLevelUp()).toBeNull();
    expect(mocks.updateUserProgress).not.toHaveBeenCalled();
  });

  it("записывает новый грейд, пути и очки при выполнении условий", async () => {
    setState(JUNIOR, completedAssessments(JUNIOR), completedProjects(10));
    const result = await checkLevelUp();

    expect(result).toMatchObject({ toLevel: expect.any(String), score: expect.any(Number) });
    expect(mocks.updateUserProgress).toHaveBeenCalledWith(
      "user-1",
      expect.objectContaining({ currentLevelId: "middle" }),
    );
    expect(mocks.reconcileAchievements).toHaveBeenCalled();
  });
});
