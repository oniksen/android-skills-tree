import { describe, expect, it } from "vitest";
import { bindQuestions } from "../../scripts/generate-questions";

describe("question binding", () => {
  it("throws instead of emitting a question without a topic", () => {
    const node = { id: "junior.test", topicIds: ["junior-osnovy-perem"] };
    const question = { id: "junior.test.q001", text: "Q", type: "concept", tags: ["unknown-tag"] };
    expect(() => bindQuestions({ node, question, tagToTopic: {}, overrides: {} })).toThrow(
      /unmatched junior\.test\.q001/,
    );
  });

  it("binds via a tag mapping inside the node and honors overrides", () => {
    const node = { id: "junior.test", topicIds: ["junior-osnovy-perem", "junior-osnovy-tipy"] };
    const question = { id: "junior.test.q001", text: "Q", type: "concept", tags: ["variables"] };
    expect(
      bindQuestions({
        node,
        question,
        tagToTopic: { variables: "junior-osnovy-perem" },
        overrides: {},
      }),
    ).toBe("junior-osnovy-perem");
    expect(
      bindQuestions({
        node,
        question: { ...question, tags: ["variables", "types"] },
        tagToTopic: { variables: "junior-osnovy-perem", types: "junior-osnovy-tipy" },
        overrides: { "junior.test.q001": "junior-osnovy-tipy" },
      }),
    ).toBe("junior-osnovy-tipy");
    expect(() =>
      bindQuestions({
        node,
        question: { ...question, tags: ["variables", "types"] },
        tagToTopic: { variables: "junior-osnovy-perem", types: "junior-osnovy-tipy" },
        overrides: {},
      }),
    ).toThrow(/ambiguous junior\.test\.q001/);
  });
});
