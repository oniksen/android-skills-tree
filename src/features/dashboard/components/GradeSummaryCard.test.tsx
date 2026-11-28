import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import GradeSummaryCard from "./GradeSummaryCard";

const grades = [
  {
    id: "junior",
    name: "Junior",
    completed: 20,
    total: 34,
    percent: 58,
    isCurrent: true,
    isLocked: false,
  },
  {
    id: "middle",
    name: "Middle",
    completed: 4,
    total: 36,
    percent: 11,
    isCurrent: false,
    isLocked: false,
  },
  {
    id: "senior",
    name: "Senior",
    completed: 0,
    total: 28,
    percent: 0,
    isCurrent: false,
    isLocked: true,
  },
];

describe("GradeSummaryCard", () => {
  it("shows every grade with its skill count and progress", () => {
    const html = renderToStaticMarkup(
      <GradeSummaryCard
        grades={grades}
        assessedSkills={24}
        totalSkills={98}
        completedProjects={1}
        totalProjects={9}
      />,
    );

    expect(html).toContain("Junior");
    expect(html).toContain("Middle");
    expect(html).toContain("Senior");
    expect(html).toContain("20/34");
    expect(html).toContain("24/98");
    expect(html).toContain("1/9");
  });

  it("marks the locked grade without a clickable link", () => {
    const html = renderToStaticMarkup(
      <GradeSummaryCard
        grades={grades}
        assessedSkills={0}
        totalSkills={98}
        completedProjects={0}
        totalProjects={9}
      />,
    );

    expect(html).not.toContain('href="/tree/senior"');
  });
});
