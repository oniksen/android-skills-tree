import { describe, expect, it } from "vitest";
import { modules, getModulesByLevelId, getModuleById } from "./modules";
import { categories } from "./categories";
import { levels } from "./levels";

describe("modules", () => {
  it("keeps every module id and orders modules inside a level", () => {
    expect(modules).toHaveLength(54);
    expect(new Set(modules.map((m) => m.id)).size).toBe(54);
    expect(getModulesByLevelId("junior")).toHaveLength(10);
    expect(getModulesByLevelId("junior")[0].id).toBe("junior-osnovy");
    expect(modules.every((m) => levels.some((l) => l.id === m.levelId))).toBe(true);
    expect(categories.map((c) => c.id)).toEqual(modules.map((m) => m.id));
    expect(getModuleById("junior-osnovy")?.title).toBeTruthy();
  });
});
