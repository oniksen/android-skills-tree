import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TREE_LABELS } from "../model/tree-labels";
import CategorySummaryCard from "./CategorySummaryCard";

describe("tree labels", () => {
  it("uses one vocabulary for module, topic and lesson", () => {
    expect(TREE_LABELS).toEqual({ module: "модуль", topic: "тема", lesson: "урок" });
    const html = renderToStaticMarkup(
      <CategorySummaryCard
        href="/tree/android/junior/module/junior-osnovy"
        name="Основы"
        score={0}
        maxScore={100}
        skillsDone={3}
        skillsTotal={9}
      />,
    );
    expect(html).toContain("3/9 тем");
    expect(html).not.toContain("подтем");
  });
});
