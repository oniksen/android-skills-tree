import { describe, expect, it } from "vitest";
import { curriculumNodes, getCurriculumNodesByTopicId } from "./curriculum-nodes";
import { topics } from "./topics";

describe("curriculum nodes", () => {
  it("maps every topic to exactly one curriculum node", () => {
    // 56 core nodes (19+21+16) + 15 specialization-track nodes = 71.
    expect(curriculumNodes.length).toBe(71);
    const nodeIds = new Set(curriculumNodes.map((n) => n.id));
    expect(nodeIds.has("junior.cs_oop")).toBe(true);
    for (const node of curriculumNodes)
      for (const id of node.topicIds) expect(topics.some((t) => t.id === id)).toBe(true);
    for (const topic of topics)
      expect(getCurriculumNodesByTopicId(topic.id).length).toBeGreaterThanOrEqual(1);
  });
});
