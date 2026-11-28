import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import LevelProgressCard from "./LevelProgressCard";

const props = {
  levelName: "Junior",
  levelNumber: 1,
  totalLevels: 4,
  score: 380,
  requiredScore: 470,
  maxScore: 650,
  categoriesDone: 4,
  categoriesTotal: 10,
  requiredSkillsDone: 11,
  requiredSkillsTotal: 16,
  subtopicPercent: 61,
  totalScore: 420,
  levelColor: "text-green-400",
  isMaxLevel: false,
};

describe("LevelProgressCard", () => {
  it("renders the grade progress as an ASCII bar instead of a ring", () => {
    const html = renderToStaticMarkup(<LevelProgressCard {...props} />);

    expect(html).toContain("380 / 650 XP");
    expect(html).toContain("обязательно");
    expect(html).toContain("дополнительно");
    expect(html).not.toContain("conic-gradient");
    expect(html).not.toContain('sub="уровень"');
  });

  it("shows the completed-grade state without progress numbers", () => {
    const html = renderToStaticMarkup(
      <LevelProgressCard {...props} isMaxLevel score={650} />,
    );

    expect(html).toContain("Максимальный уровень достигнут");
  });

  it("shows grade-level counters and the overall XP", () => {
    const html = renderToStaticMarkup(<LevelProgressCard {...props} />);

    expect(html).toContain("4/10");
    expect(html).toContain("11/16");
    expect(html).toContain("61%");
    expect(html).toContain("420");
  });
});
