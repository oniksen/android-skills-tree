import { describe, expect, it } from "vitest";
import {
  lessonStudyHref,
  resolveLessonAnchor,
  resolveTopicAnchor,
  resolveTopicSectionTitle,
  topicStudyHref,
} from "@/shared/lib/topic-anchor";

describe("topic anchors", () => {
  it("resolves the anchor of the nth non-service section", () => {
    expect(resolveTopicAnchor("osnovy-programmirovaniya-kotlin", 1)).toBe("peremennye");
    expect(resolveTopicAnchor("osnovy-programmirovaniya-kotlin", 9)).toBe("osnovy-algoritmov");
    expect(resolveTopicAnchor("missing-material", 1)).toBeUndefined();
    expect(resolveTopicAnchor("osnovy-programmirovaniya-kotlin", 99)).toBeUndefined();
    expect(resolveTopicSectionTitle("osnovy-programmirovaniya-kotlin", 1)).toContain("Переменные");
  });

  it("builds UI links to the module material with and without an anchor", () => {
    expect(
      topicStudyHref({
        trackId: "android",
        levelSlug: "junior",
        moduleId: "junior-osnovy",
        materialId: "osnovy-programmirovaniya-kotlin",
        topicOrder: 1,
      }),
    ).toBe("/tree/android/junior/module/junior-osnovy/study#peremennye");
    // Topic with a material section: link to its anchor.
    expect(
      topicStudyHref({
        trackId: "android",
        levelSlug: "junior",
        moduleId: "junior-data",
        materialId: "data-and-storage-basics",
        topicOrder: 9,
      }),
    ).toBe("/tree/android/junior/module/junior-data/study#paging-basics");
    // Module without material: no link (the stub page exists only as a route).
    expect(
      topicStudyHref({
        trackId: "android",
        levelSlug: "middle",
        moduleId: "middle-kotlin",
        topicOrder: 1,
      }),
    ).toBeNull();
  });
});

describe("lesson anchors", () => {
  const materialId = "osnovy-programmirovaniya-kotlin";

  it("resolves a lesson to its subsection by position when counts match", () => {
    expect(resolveLessonAnchor(materialId, 1, "val vs var", 0, 6)).toBe("val-i-var");
    expect(
      resolveLessonAnchor(materialId, 1, "lateinit и lazy (назначение и базовое применение)", 5, 6),
    ).toBe("lateinit-i-lazy");
  });

  it("matches by title when a topic has more subsections than lessons", () => {
    // Topic 8: 8 lessons but 9 subsections (`finally` is its own subsection).
    expect(resolveLessonAnchor(materialId, 8, "try / catch / finally", 1, 8)).toBe(
      "try-catch-finally",
    );
    expect(resolveLessonAnchor(materialId, 8, "throw", 2, 8)).toBe("operator-throw");
    expect(
      resolveLessonAnchor(materialId, 8, "Представление результата (Result, sealed class)", 7, 8),
    ).toBe("predstavlenie-rezultata-result-i-sealed-class");
  });

  it("returns undefined for an unmatched lesson and unknown material", () => {
    expect(resolveLessonAnchor(materialId, 8, "Что-то постороннее", 0, 8)).toBeUndefined();
    expect(resolveLessonAnchor("missing-material", 1, "val vs var", 0, 6)).toBeUndefined();
  });

  it("builds a direct lesson link into the module material", () => {
    expect(
      lessonStudyHref({
        trackId: "android",
        levelSlug: "junior",
        moduleId: "junior-osnovy",
        materialId,
        topicOrder: 8,
        lessonName: "throw",
        lessonIndex: 2,
        lessonCount: 8,
      }),
    ).toBe("/tree/android/junior/module/junior-osnovy/study#operator-throw");
    expect(
      lessonStudyHref({
        trackId: "android",
        levelSlug: "junior",
        moduleId: "junior-osnovy",
        topicOrder: 8,
        lessonName: "throw",
        lessonIndex: 2,
        lessonCount: 8,
      }),
    ).toBeNull();
  });
});
