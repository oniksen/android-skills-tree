import { describe, expect, it } from "vitest";
import { questions, getQuestionsByTopicId } from "./questions";
import { topics } from "./topics";
import { curriculumNodes } from "./curriculum-nodes";

describe("question bank", () => {
  it("generates 756 questions bound to existing topics", () => {
    expect(questions).toHaveLength(756);
    expect(new Set(questions.map((q) => q.id)).size).toBe(756);
    expect(questions.every((q) => topics.some((t) => t.id === q.topicId))).toBe(true);
    expect(questions.every((q) => q.rubric.length > 0 && q.depth >= 1 && q.depth <= 5)).toBe(true);
    expect(questions.filter((q) => q.trackId === "android")).toHaveLength(640);
  });

  // Topics with no semantically fitting question in their curriculum node(s):
  // covered topics are bound from the node's own questions, never glued to a
  // foreign topic just to fill the slot. Shrink this list only by binding a
  // real question to the topic (override in topic-bindings.json).
  const WITHOUT_QUESTIONS = new Set([
    "junior-osnovy-uslov", "junior-osnovy-cikly", "junior-osnovy-funkc", "junior-osnovy-oshibki",
    "junior-kotlin-hof", "junior-kotlin-sealed", "junior-kotlin-packages",
    "junior-android-studio", "junior-android-resources", "junior-android-permissions",
    "junior-android-toast", "junior-android-notifications",
    "junior-ui-textview", "junior-ui-button", "junior-ui-imageview", "junior-ui-linear",
    "junior-ui-viewbinding", "junior-ui-style", "junior-data-dto",
    "junior-async-handler", "junior-async-flow", "junior-arch-mvp", "junior-arch-livedata",
    "junior-nav-fragment", "junior-nav-service", "junior-nav-broadcast",
    "junior-nav-content-provider", "junior-tools-adb",
    "middle-coroutines-repeat", "middle-components-fragment", "middle-components-broadcast",
    "middle-components-provider", "middle-ui-animations", "middle-arch-mvvm",
    "middle-data-datastore", "middle-networking-converters", "middle-networking-upload",
    "middle-networking-download", "middle-networking-graphql",
    "middle-di-hilt", "middle-di-dagger", "middle-di-modules", "middle-di-provides",
    "middle-di-binds", "middle-di-koin",
    "middle-tools-crashlytics", "middle-tools-google-play-services", "middle-tools-lint",
    "strong-kotlin-reified", "strong-kotlin-contracts", "strong-kotlin-dsl",
    "strong-kotlin-reflection", "strong-kotlin-kclass",
    "strong-flow-shared", "strong-flow-state", "strong-flow-select", "strong-flow-channels",
    "strong-flow-actor", "strong-arch-clean", "strong-arch-solid", "strong-arch-ddd",
    "strong-arch-convention-plugins", "strong-arch-java-migration", "strong-data-proto",
    "senior-kotlin-multiplatform", "senior-kotlin-reflection", "senior-concurrency-dispatchers",
    "senior-platform-wms", "senior-platform-looper", "senior-arch-ddd", "senior-arch-cqrs",
    "senior-data-query", "senior-networking-http2", "senior-networking-http3",
    "senior-networking-grpc", "senior-networking-tls", "senior-networking-cert",
    "senior-di-dagger", "senior-di-graph", "senior-di-scopes", "senior-test-snapshot",
    "senior-cicd-firebase",
  ]);

  it("binds at least one question to every covered topic", () => {
    for (const topic of topics) {
      const count = getQuestionsByTopicId(topic.id).length;
      if (WITHOUT_QUESTIONS.has(topic.id)) {
        expect(count, `${topic.id} is waived but now covered`).toBe(0);
      } else {
        expect(count, topic.id).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it("binds every question to a topic of its own curriculum node", () => {
    for (const q of questions) {
      const node = curriculumNodes.find((n) => n.id === q.curriculumNodeId)!;
      expect(node.topicIds).toContain(q.topicId);
      expect(q.moduleId).toBe(topics.find((t) => t.id === q.topicId)!.moduleId);
      expect(q.question).toBe(q.question.trim());
      expect(q.answer).toBe("");
    }
  });
});
