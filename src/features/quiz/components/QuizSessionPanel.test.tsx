import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import QuizSessionPanel from "./QuizSessionPanel";

const props = {
  grade: "junior",
  topic: "Переменные и val/var",
  skillName: "Переменные",
  used: 3,
  limit: 5,
  score: 72,
  reason: "Ответ раскрывает val, но не упоминает var.",
  rubric: "val и var, области видимости",
  savedLast4: "ab12",
  canAskNew: true,
  onNew: () => {},
};

function render(overrides: Partial<typeof props> = {}) {
  return renderToStaticMarkup(<QuizSessionPanel {...props} {...overrides} />);
}

describe("QuizSessionPanel", () => {
  it("показывает контекст сессии и результат оценки", () => {
    const html = render();
    expect(html).toContain("junior");
    expect(html).toContain("Переменные и val/var");
    expect(html).toContain("3/5");
    expect(html).toContain("72");
    expect(html).toContain("val и var, области видимости");
    expect(html).toContain("Ответ раскрывает val, но не упоминает var.");
    expect(html).toContain("[new]");
  });

  it("блокирует новый вопрос, когда сессия не позволяет его задать", () => {
    const html = render({ canAskNew: false });
    expect(html).toMatch(/<button\b[^>]*\bdisabled\b[^>]*>\[new\]/);
  });
});
