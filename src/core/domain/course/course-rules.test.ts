import { describe, expect, it } from "vitest";
import { selectQuizPool } from "./course-rules";
import type { CourseQuestion } from "./types";

describe("selectQuizPool", () => {
  const qs = [
    { id: "a", trackId: "android", level: "junior", topicId: "t1" },
    { id: "b", trackId: "kmp", level: "junior", topicId: "t2" },
    { id: "c", trackId: "android", level: "senior", topicId: "t3" },
  ] as CourseQuestion[];

  it("selects a track-scoped pool and falls back when empty", () => {
    expect(
      selectQuizPool({ questions: qs, userLevelOrder: 1, trackId: "android", completedTopicIds: [] }).map(
        (q) => q.id,
      ),
    ).toEqual(["a"]);
    expect(
      selectQuizPool({ questions: qs, userLevelOrder: 1, trackId: "graphics", completedTopicIds: [] }),
    ).toHaveLength(0);
  });

  it("never returns questions above the user's level in the fallback pool", () => {
    expect(
      selectQuizPool({
        questions: qs,
        userLevelOrder: 1,
        trackId: "android",
        completedTopicIds: ["t3"],
      }).map((q) => q.id),
    ).toEqual(["a"]);
  });

  it("prefers level- and completion-scoped questions when the preferred pool is non-empty", () => {
    expect(
      selectQuizPool({
        questions: qs,
        userLevelOrder: 1,
        trackId: "android",
        completedTopicIds: ["t1", "t3"],
      }).map((q) => q.id),
    ).toEqual(["a"]);
    expect(
      selectQuizPool({
        questions: qs,
        userLevelOrder: 3,
        trackId: "android",
        completedTopicIds: new Set(["t3"]),
      }).map((q) => q.id),
    ).toEqual(["c"]);
  });
});
