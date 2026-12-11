import { describe, expect, it } from "vitest";
import { DEFAULT_DIRECTION_ID, directions, getDirectionById } from "./directions";
import { categories } from "./categories";
import { getLevelsByDirection, levels } from "./levels";
import { getSkillsByDirectionId, getSkillsByLevelId } from "./skills";

describe("directions", () => {
  it("has unique ids and a resolved default", () => {
    const ids = directions.map((direction) => direction.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain(DEFAULT_DIRECTION_ID);
    expect(getDirectionById(DEFAULT_DIRECTION_ID)).toBeDefined();
  });

  it("every direction has exactly three ordered levels", () => {
    for (const direction of directions) {
      expect(getLevelsByDirection(direction.id).map((level) => level.levelOrder)).toEqual([
        1, 2, 3,
      ]);
    }
  });

  it("every direction has categories and skills in each level", () => {
    for (const direction of directions) {
      for (const level of getLevelsByDirection(direction.id)) {
        expect(
          categories.filter((category) => category.levelId === level.id).length,
          level.id,
        ).toBeGreaterThan(0);
        expect(getSkillsByLevelId(level.id).length, level.id).toBeGreaterThan(0);
      }
    }
  });

  it("returns every skill of a direction, including the Android core", () => {
    expect(getSkillsByDirectionId("android").length).toBeGreaterThan(
      getSkillsByDirectionId("kmp").length,
    );
    expect(getSkillsByDirectionId("kmp")).toHaveLength(3);
  });

  it("Strong Middle is not a level any more", () => {
    expect(levels.some((level) => level.id === "strong-middle")).toBe(false);
    expect(levels.some((level) => level.slug === "strong-middle")).toBe(false);
  });

  it("Middle is a three-project gate and Senior stays at five", () => {
    const middle = levels.find((level) => level.id === "middle");
    const senior = levels.find((level) => level.id === "senior");
    expect(middle?.requiredProjectCount).toBe(3);
    expect(senior?.requiredProjectCount).toBe(5);
  });
});
