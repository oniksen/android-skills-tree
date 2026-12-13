import { describe, expect, it } from "vitest";
import { dataCatalogRepository } from "./data-catalog-repository";

describe("DataCatalogRepository", () => {
  it("exposes tracks, levels, modules and topics from the web catalog", () => {
    expect(dataCatalogRepository.getTracks().map((t) => t.id)).toContain("android");
    expect(dataCatalogRepository.getLevels("android").map((l) => l.id)).toEqual([
      "junior",
      "middle",
      "senior",
    ]);
    const modules = dataCatalogRepository.getModules("junior");
    expect(modules).toHaveLength(10);
    const topics = dataCatalogRepository.getTopics("junior-osnovy");
    expect(topics.length).toBeGreaterThan(0);
    expect(dataCatalogRepository.getByTopic("junior-osnovy-perem").length).toBeGreaterThan(0);
  });

  it("loads precompiled blocks for a module with material and null otherwise", () => {
    const doc = dataCatalogRepository.getModuleMaterial("junior-osnovy");
    expect(doc?.meta.title).toBeTruthy();
    expect(doc?.sections.length).toBeGreaterThan(0);
    expect(dataCatalogRepository.getModuleMaterial("senior-kotlin")).toBeNull();
    expect(dataCatalogRepository.getModuleMaterial("no-such-module")).toBeNull();
  });
});
