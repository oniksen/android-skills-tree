import { describe, expect, it } from "vitest";
import { modules } from "@/data/modules";
import { getTopicsByModuleId } from "@/data/topics";
import { fetchStudyMaterial } from "./study-material";
import { resolveTopicAnchor, resolveTopicSectionTitle } from "@/shared/lib/topic-anchor";

describe("module materials", () => {
  it("binds every module material to its level and topics", async () => {
    const withMaterial = modules.filter((m) => m.materialId);
    expect(withMaterial).toHaveLength(10);
    expect(new Set(withMaterial.map((m) => m.materialId)).size).toBe(10);
    for (const mod of withMaterial) {
      const material = await fetchStudyMaterial(mod.materialId!);
      expect(material?.grade).toBe(mod.levelId);
      const topics = getTopicsByModuleId(mod.id);
      // Gap topics added to the catalog without a material section: their
      // study link falls back to the start of the material (Review Focus 2).
      const WITHOUT_SECTION = new Set(["junior-data-paging", "junior-tools-communication"]);
      for (const topic of topics) {
        const anchor = resolveTopicAnchor(mod.materialId!, topic.order);
        if (WITHOUT_SECTION.has(topic.id)) {
          expect(anchor, `${topic.id} unexpectedly has a section`).toBeUndefined();
          continue;
        }
        expect(anchor, `${topic.id} has no section`).toBeTruthy();
        const norm = (v: string) => v.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
        expect(norm(resolveTopicSectionTitle(mod.materialId!, topic.order) ?? "")).toContain(
          norm(topic.title.replace(/^[\d.\s]+/, "")),
        );
      }
    }
    expect(modules.filter((m) => !m.materialId)).toHaveLength(44);
  });
});
