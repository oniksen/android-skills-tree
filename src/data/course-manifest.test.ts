import { describe, expect, it } from "vitest";
import manifest from "../../content/course.manifest.json";
import { modules } from "./modules";
import { topics } from "./topics";

describe("course manifest", () => {
  it("manifest mirrors the app catalog", () => {
    expect(manifest.schemaVersion).toBe(1);
    expect(manifest.modules).toHaveLength(modules.length);
    expect(manifest.topics).toHaveLength(topics.length);
    expect(manifest.modules.filter((m) => m.materialMissing)).toHaveLength(
      modules.filter((m) => !m.materialId).length,
    );
    expect(manifest.topics.map((t) => t.id)).toEqual(topics.map((t) => t.id));
  });
});
