import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import TopicInterviewQuestions from "./TopicInterviewQuestions";

describe("TopicInterviewQuestions", () => {
  it("shows the question with a type badge and the pending-answer note", () => {
    const html = renderToStaticMarkup(<TopicInterviewQuestions topicId="junior-osnovy-perem" />);
    expect(html).toContain("Вопросы на собеседовании");
    expect(html).toContain("Ответ готовится");
    expect(html).toMatch(/понятие|сравнение|отладка|проектирование/);
  });

  it("renders nothing for a topic without bank questions", () => {
    const html = renderToStaticMarkup(<TopicInterviewQuestions topicId="junior-osnovy-uslov" />);
    expect(html).toBe("");
  });
});
