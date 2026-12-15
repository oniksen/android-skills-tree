import { describe, expect, it } from "vitest";
import { calcTotalScore } from "./scoring";
import { mergeAssessmentIntoState } from "./assessment-cache-merge";
import type { UserState } from "@/types";

const FIRST_SKILL = "skill-a";
const SECOND_SKILL = "skill-b";

function stateWith(overrides: Partial<UserState> = {}): UserState {
  return {
    schemaVersion: 2,
    progress: {
      currentLevelId: "middle",
      unlockedLevelIds: ["junior", "middle"],
      totalScore: 0,
    },
    assessments: {},
    projects: {},
    achievements: {},
    currency: { balance: 0, items: {}, updatedAt: new Date() },
    streak: {
      activeDays: [],
      frozenDays: [],
      lastActiveDate: "",
      currentStreak: 0,
      longestStreak: 0,
      updatedAt: new Date(),
    },
    settings: { maxDailyQuestions: 5, updatedAt: new Date() },
    ...overrides,
  };
}

describe("mergeAssessmentIntoState", () => {
  it("keeps a newer level-up that the listener already delivered", () => {
    // A stale hook closure would still hold currentLevelId "junior" and
    // overwrite the fresh snapshot, leaving the next grade locked.
    const current = stateWith();
    const next = mergeAssessmentIntoState(current, FIRST_SKILL, {
      score: 1,
      subtopics: { a: true },
    });

    expect(next.progress.currentLevelId).toBe("middle");
    expect(next.progress.unlockedLevelIds).toEqual(["junior", "middle"]);
  });

  it("keeps assessments of other skills written by an earlier toggle", () => {
    const current = stateWith({
      assessments: { [FIRST_SKILL]: { score: 3, subtopics: { a: true } } },
    });
    const next = mergeAssessmentIntoState(current, SECOND_SKILL, {
      score: 2,
      subtopics: { b: true },
    });

    expect(next.assessments[FIRST_SKILL]).toEqual({ score: 3, subtopics: { a: true } });
    expect(next.assessments[SECOND_SKILL]).toEqual({ score: 2, subtopics: { b: true } });
  });

  it("recomputes totalScore from the merged map", () => {
    const current = stateWith({
      assessments: { [FIRST_SKILL]: { score: 1, subtopics: { a: true } } },
    });
    const next = mergeAssessmentIntoState(current, SECOND_SKILL, {
      score: 2,
      subtopics: { b: true },
    });

    expect(next.progress.totalScore).toBe(calcTotalScore(next.assessments));
  });
});
