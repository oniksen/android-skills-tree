import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ToastProvider } from "@/shared/lib/toast-context";
import SkillDetailContent from "./SkillDetailContent";

const props = {
  skillId: "junior-kotlin-sintaks",
  name: "Переменные",
  description: "Объявление переменных и их инициализация.",
  subtopics: ["val, var", "Объявление и инициализация"],
  subtopicState: {},
  subtopicPercent: 0,
  readonly: true,
};

function render(ui: React.ReactNode) {
  return renderToStaticMarkup(<ToastProvider>{ui}</ToastProvider>);
}

describe("SkillDetailContent", () => {
  it("shows every subtopic inline", () => {
    const html = render(<SkillDetailContent {...props} />);

    expect(html).toContain("val, var");
    expect(html).toContain("Объявление и инициализация");
  });

  it("hides the category name inside a category page block", () => {
    const withCategory = render(<SkillDetailContent {...props} />);
    const withoutCategory = render(
      <SkillDetailContent {...props} showCategory={false} />,
    );

    expect(withCategory).toContain("Kotlin Basics");
    expect(withoutCategory).not.toContain("Kotlin Basics");
  });

  it("links lessons straight to their material anchor when lessonHref is given", () => {
    const lessonHref = (lesson: string) =>
      `/tree/android/junior/module/junior-osnovy/study#${lesson === "val, var" ? "val-i-var" : "obyavlenie-i-initsializatsiya"}`;

    const readonlyHtml = render(<SkillDetailContent {...props} lessonHref={lessonHref} />);
    expect(readonlyHtml).toContain('href="/tree/android/junior/module/junior-osnovy/study#val-i-var"');
    expect(readonlyHtml).toContain("Читать материал: val, var");

    const interactiveHtml = render(
      <SkillDetailContent {...props} readonly={false} lessonHref={lessonHref} />,
    );
    expect(interactiveHtml).toContain('href="/tree/android/junior/module/junior-osnovy/study#val-i-var"');
    expect(interactiveHtml).toContain("Читать материал: val, var");
  });

  it("keeps the quiz info affordance", () => {
    const html = render(<SkillDetailContent {...props} />);

    expect(html).toContain("Информация о вопросах квиза");
  });
});
