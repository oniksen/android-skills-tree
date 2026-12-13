import { describe, expect, it } from "vitest";
import type { Question } from "@/data/questions/types";
import { loadQuestions, filterQuizPool, getTrackIdForLevel } from "./quiz-question-loader";

describe("loadQuestions", () => {
  it("loads only the questions of the requested track and level", async () => {
    const android = await loadQuestions(3, "android");
    const kmp = await loadQuestions(1, "kmp");
    expect(android).toHaveLength(640);
    expect(android.every((q) => q.trackId === "android")).toBe(true);
    expect(kmp.every((q) => q.trackId === "kmp" && q.level === "junior")).toBe(true);
    expect(android.some((q) => q.id.startsWith("special."))).toBe(false);
  });

  it("returns an empty pool instead of foreign-track questions", () => {
    const questionsForTest = [
      { id: "a", trackId: "android", level: "junior", topicId: "junior-osnovy-perem" },
    ] as Question[];
    const pool = filterQuizPool(questionsForTest, {
      userLevelOrder: 1,
      trackId: "graphics",
      completedTopicIds: new Set(),
    });
    expect(pool).toHaveLength(0);
  });

  it("filters by completed topics within the track", () => {
    const questionsForTest = [
      { id: "a", trackId: "android", level: "junior", topicId: "junior-osnovy-perem" },
      { id: "b", trackId: "android", level: "senior", topicId: "senior-arch-ddd" },
      { id: "c", trackId: "kmp", level: "junior", topicId: "special-kmp-junior" },
    ] as Question[];
    const pool = filterQuizPool(questionsForTest, {
      userLevelOrder: 1,
      trackId: "android",
      completedTopicIds: new Set(["junior-osnovy-perem", "senior-arch-ddd"]),
    });
    expect(pool.map((q) => q.id)).toEqual(["a"]);
  });

  it("resolves the track from the level", () => {
    expect(getTrackIdForLevel("junior")).toBe("android");
    expect(getTrackIdForLevel("kmp-junior")).toBe("kmp");
    expect(getTrackIdForLevel("no-such-level")).toBe("android");
  });
});
