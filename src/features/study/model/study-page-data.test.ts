import { describe, expect, it } from "vitest";
import { getModuleStudyPageData, getTopicStudyPageData } from "./study-page-data";

describe("study page data", () => {
  it("returns material, missing stub and topic anchors", async () => {
    expect((await getModuleStudyPageData("android", "junior", "junior-osnovy"))?.kind).toBe(
      "material",
    );
    const missing = await getModuleStudyPageData("android", "middle", "middle-kotlin");
    expect(missing?.kind).toBe("missing");
    if (missing?.kind === "missing") {
      expect(missing.moduleTitle).toBeTruthy();
      expect(missing.topics.length).toBeGreaterThan(0);
    }
    expect(await getModuleStudyPageData("android", "junior", "senior-kotlin")).toBeNull();
    expect(await getTopicStudyPageData("android", "junior", "junior-osnovy-perem")).toEqual({
      moduleId: "junior-osnovy",
      anchor: "peremennye",
    });
    // Topic with a material section: redirect target carries its anchor.
    expect(await getTopicStudyPageData("android", "junior", "junior-data-paging")).toEqual({
      moduleId: "junior-data",
      anchor: "paging-basics",
    });
  });
});
