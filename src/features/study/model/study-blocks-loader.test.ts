import { describe, expect, it } from "vitest";
import { parseStudyDocument } from "./parse-study-document";
import { loadStudyBlocks } from "./study-blocks-loader";
import { fetchStudyMaterial } from "../study-material";
import { STUDY_MATERIALS } from "../study-materials.generated";

describe("study blocks loader", () => {
  it("precompiled blocks match the parser output byte for byte", async () => {
    const built = await loadStudyBlocks("osnovy-programmirovaniya-kotlin");
    const parsed = parseStudyDocument(
      (await fetchStudyMaterial("osnovy-programmirovaniya-kotlin"))!.content,
      { grade: "junior" },
    );
    expect(built).toEqual(parsed);
  });

  it("precompiles every material", async () => {
    for (const material of Object.values(STUDY_MATERIALS)) {
      const built = await loadStudyBlocks(material.id);
      const parsed = parseStudyDocument(material.content, { grade: material.grade });
      expect(built, material.id).toEqual(parsed);
    }
    expect(await loadStudyBlocks("missing-material")).toBeNull();
  });
});
