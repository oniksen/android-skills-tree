import { describe, expect, it } from "vitest";
import { readCurriculum } from "./curriculum-source";

describe("curriculum source", () => {
  it("ships the v1.3.0 curriculum with 756 unique questions", () => {
    const c = readCurriculum();
    expect(c.schema_version).toBe("1.3.0");
    expect(c.grades.map((g) => g.id)).toEqual(["junior", "middle", "senior"]);
    expect(c.grades.map((g) => g.themes.reduce((n, t) => n + t.questions.length, 0))).toEqual([
      193, 278, 169,
    ]);
    const trackQuestions = c.specialization_tracks.flatMap((tr) =>
      tr.levels.flatMap((l) => l.themes.flatMap((t) => t.questions)),
    );
    expect(trackQuestions).toHaveLength(116);
    const ids = [
      ...c.grades.flatMap((g) => g.themes.flatMap((t) => t.questions)),
      ...trackQuestions,
    ].map((q) => q.id);
    expect(new Set(ids).size).toBe(756);
  });
});
