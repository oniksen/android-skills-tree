import { describe, expect, it } from "vitest";
import { categoryHref, skillDetailHref, skillStudyHref } from "./viewport";

describe("categoryHref", () => {
  it("builds the category page path", () => {
    expect(categoryHref("junior", "junior-osnovy")).toBe(
      "/tree/junior/category/junior-osnovy",
    );
  });
});

describe("skillDetailHref", () => {
  it("points to the skill block on its category page", () => {
    expect(skillDetailHref("junior", "junior-kotlin-sintaks")).toBe(
      "/tree/junior/category/junior-kotlin#skill-junior-kotlin-sintaks",
    );
  });

  it("falls back to the tree for an unknown skill", () => {
    expect(skillDetailHref("junior", "no-such-skill")).toBe("/tree/junior");
  });
});

describe("skillStudyHref", () => {
  it("points to the study-material section that covers the skill", () => {
    expect(skillStudyHref("junior", "junior-android-studio")).toBe(
      "/tree/junior/skill/junior-android-studio/study#android-studio",
    );
  });

  it("uses the first section of a grouped material", () => {
    expect(skillStudyHref("junior", "junior-kotlin-scope")).toBe(
      "/tree/junior/skill/junior-kotlin-scope/study#let",
    );
  });

  it("returns undefined when the skill has no study anchor", () => {
    expect(skillStudyHref("middle", "middle-kotlin-generics")).toBeUndefined();
    expect(skillStudyHref("junior", "no-such-skill")).toBeUndefined();
  });
});
