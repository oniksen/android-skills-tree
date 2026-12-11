import { describe, expect, it } from "vitest";
import { categoryHref, skillDetailHref, treeSkillHref } from "./viewport";

describe("categoryHref", () => {
  it("builds the direction-aware category page path", () => {
    expect(categoryHref("android", "junior", "junior-osnovy")).toBe(
      "/tree/android/junior/category/junior-osnovy",
    );
    expect(categoryHref("kmp", "junior", "kmp-junior-core")).toBe(
      "/tree/kmp/junior/category/kmp-junior-core",
    );
  });
});

describe("skillDetailHref", () => {
  it("points to the skill block on its category page", () => {
    expect(skillDetailHref("android", "junior", "junior-kotlin-sintaks")).toBe(
      "/tree/android/junior/category/junior-kotlin#skill-junior-kotlin-sintaks",
    );
  });

  it("falls back to the tree for an unknown skill", () => {
    expect(skillDetailHref("android", "junior", "no-such-skill")).toBe(
      "/tree/android/junior",
    );
  });
});

describe("treeSkillHref", () => {
  it("returns the grade page of a direction", () => {
    expect(treeSkillHref("form_factors", "senior")).toBe(
      "/tree/form_factors/senior",
    );
  });
});
