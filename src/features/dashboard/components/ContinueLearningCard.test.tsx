import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ContinueLearningCard from "./ContinueLearningCard";
import type { ContinueLearningTarget } from "@/core/domain/dashboard-focus";

const target: ContinueLearningTarget = {
  skillId: "junior-osnovy-perem",
  name: "Переменные",
  categoryName: "Основы программирования",
  percent: 33,
  subtopicsDone: 2,
  subtopicsTotal: 6,
};

describe("ContinueLearningCard", () => {
  it("links the next skill and its study material", () => {
    const html = renderToStaticMarkup(
      <ContinueLearningCard
        target={target}
        href="/tree/junior/skill/junior-osnovy-perem"
        studyHref="/tree/junior/skill/junior-osnovy-perem/study"
      />,
    );

    expect(html).toContain("Переменные");
    expect(html).toContain("2/6");
    expect(html).toContain('href="/tree/junior/skill/junior-osnovy-perem"');
    expect(html).toContain("/study");
  });

  it("shows a completion message when the grade has no remaining skills", () => {
    const html = renderToStaticMarkup(<ContinueLearningCard target={null} />);

    expect(html).toContain("Все навыки грейда пройдены");
    expect(html).not.toContain("Открыть навык");
  });
});
