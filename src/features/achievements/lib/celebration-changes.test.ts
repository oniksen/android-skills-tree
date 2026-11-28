import { describe, expect, it } from "vitest";
import {
  detectAchievementChanges,
  isTieredAchievementType,
} from "@/features/achievements/lib/celebration-utils";

describe("isTieredAchievementType", () => {
  it("marks only progress achievements as tiered", () => {
    expect(isTieredAchievementType("category_perfect")).toBe(true);
    expect(isTieredAchievementType("level_master")).toBe(true);
    expect(isTieredAchievementType("path_complete")).toBe(true);
  });

  it("does not tier one-off achievements", () => {
    expect(isTieredAchievementType("grade_complete")).toBe(false);
    expect(isTieredAchievementType("level_up")).toBe(false);
    expect(isTieredAchievementType("streak_7")).toBe(false);
  });
});

describe("detectAchievementChanges", () => {
  it("does not celebrate anything on first load", () => {
    expect(
      detectAchievementChanges(null, new Map([["category-perfect:a", "Камень"]])),
    ).toEqual([]);
  });

  it("reports a newly earned achievement with its icon and no tier", () => {
    expect(
      detectAchievementChanges(
        new Map(),
        new Map([["streak:7", null]]),
      ),
    ).toEqual([{ id: "streak:7", tier: null, kind: "new" }]);
  });

  it("reports a tier upgrade for an already earned achievement", () => {
    expect(
      detectAchievementChanges(
        new Map([["category-perfect:a", "Камень"]]),
        new Map([["category-perfect:a", "Агат"]]),
      ),
    ).toEqual([{ id: "category-perfect:a", tier: "Агат", kind: "tier-up" }]);
  });

  it("ignores unchanged and lower tiers", () => {
    const prev = new Map([
      ["category-perfect:a", "Гранат"],
      ["category-perfect:b", "Камень"],
    ]);
    const next = new Map([
      ["category-perfect:a", "Гранат"],
      ["category-perfect:b", null],
    ]);

    expect(detectAchievementChanges(prev, next)).toEqual([]);
  });
});
