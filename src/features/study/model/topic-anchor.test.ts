import { describe, expect, it } from "vitest";
import { resolveTopicAnchor, resolveTopicSectionTitle, topicStudyHref } from "@/shared/lib/topic-anchor";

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
    // Topic without a material section: link to the material start.
    expect(
      topicStudyHref({
        trackId: "android",
        levelSlug: "junior",
        moduleId: "junior-data",
        materialId: "data-and-storage-basics",
        topicOrder: 9,
      }),
    ).toBe("/tree/android/junior/module/junior-data/study");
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
