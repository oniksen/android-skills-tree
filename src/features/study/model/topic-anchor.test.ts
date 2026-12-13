import { describe, expect, it } from "vitest";
import { resolveTopicAnchor, resolveTopicSectionTitle } from "./topic-anchor";

describe("topic anchors", () => {
  it("resolves the anchor of the nth non-service section", () => {
    expect(resolveTopicAnchor("osnovy-programmirovaniya-kotlin", 1)).toBe("peremennye");
    expect(resolveTopicAnchor("osnovy-programmirovaniya-kotlin", 9)).toBe("osnovy-algoritmov");
    expect(resolveTopicAnchor("missing-material", 1)).toBeUndefined();
    expect(resolveTopicAnchor("osnovy-programmirovaniya-kotlin", 99)).toBeUndefined();
    expect(resolveTopicSectionTitle("osnovy-programmirovaniya-kotlin", 1)).toContain("Переменные");
  });
});
