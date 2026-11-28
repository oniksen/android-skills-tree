import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import DailyQuizCard from "./DailyQuizCard";

describe("DailyQuizCard", () => {
  it("shows today's answered questions against the configured limit", () => {
    const html = renderToStaticMarkup(
      <DailyQuizCard todayCount={2} maxDailyQuestions={5} groqConfigured />,
    );

    expect(html).toContain("2 / 5");
    expect(html).toContain("Тренироваться");
    expect(html).toContain("/quiz");
    expect(html).toContain("40%");
  });

  it("warns when the quiz key is missing", () => {
    const html = renderToStaticMarkup(
      <DailyQuizCard todayCount={0} maxDailyQuestions={5} groqConfigured={false} />,
    );

    expect(html).toContain("Groq");
    expect(html).toContain("Настройки");
  });
});
