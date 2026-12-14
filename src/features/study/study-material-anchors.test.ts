import { describe, expect, it } from "vitest";
import { parseStudyHeadingAnchor } from "./components/markdown-components";
import { collectHeadings, parseStudyDocument } from "./model/parse-study-document";
import { STUDY_MATERIALS } from "./study-materials.generated";

const ANCHOR = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

describe.each(Object.values(STUDY_MATERIALS))("якоря: $id", (material) => {
  it("у каждого раздела есть явный якорь, все якоря уникальны", () => {
    const document = parseStudyDocument(material.content, {
      grade: material.grade,
    })!;
    const anchors: string[] = [];

    for (const section of document.sections) {
      const { anchor } = parseStudyHeadingAnchor(section.title);
      expect(anchor, section.title).not.toBeNull();
      anchors.push(anchor!);

      for (const block of section.blocks) {
        if (block.type !== "markdown") continue;

        for (const heading of collectHeadings(block.content.split("\n"))) {
          if (heading.level !== 3) continue;

          const parsed = parseStudyHeadingAnchor(heading.title);
          if (parsed.anchor) anchors.push(parsed.anchor);
        }
      }
    }

    for (const anchor of anchors) expect(anchor).toMatch(ANCHOR);
    expect(new Set(anchors).size).toBe(anchors.length);
  });
});

const SERVICE = /^(итогов|источник|проект)/i;
// Контракт привязки: число Topic в модуле. Меняется только вместе с данными курса.
const TOPIC_SECTIONS: Record<string, number> = {
  "android-basics": 16,
  "architecture-basics": 9,
  "asynchronous-basics": 7,
  "data-and-storage-basics": 9,
  "kotlin-basics": 13,
  "navigaciya-i-komponenty": 5,
  "osnovy-programmirovaniya-kotlin": 9,
  "testing-basics": 3,
  "tools-basics": 6,
  "ui-basics": 11,
};

describe("структура материалов junior", () => {
  it("every junior material has one H1 and one H2 per topic", () => {
    for (const material of Object.values(STUDY_MATERIALS)) {
      const doc = parseStudyDocument(material.content, { grade: material.grade });
      expect(doc, material.id).not.toBeNull();
      const topicSections = doc!.sections.filter(
        (s) => !SERVICE.test(s.title.replace(/\{#[^}]+\}/, "").trim()),
      );
      expect(topicSections, material.id).toHaveLength(TOPIC_SECTIONS[material.id]);
      expect(doc!.sections.every((s) => !/^\s*###\s*Вопросы на собеседовании/m.test(s.title))).toBe(
        true,
      );
      expect(material.content, material.id).not.toMatch(/^\s*###\s*Вопросы на собеседовании\s*$/m);
    }
  });
});
