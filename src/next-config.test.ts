import { describe, expect, it } from "vitest";
import config from "../next.config";

describe("next.config redirects", () => {
  it("redirects the pre-v2 course URLs", async () => {
    const rules = await config.redirects!();
    const bySource = new Map(rules.map((r) => [r.source, r.destination]));
    expect(bySource.get("/tree/:direction/:grade/category/:categoryId")).toBe(
      "/tree/:direction/:grade/module/:categoryId",
    );
    expect(bySource.get("/tree/:direction/:grade/skill/:skillId/study")).toBe(
      "/tree/:direction/:grade/topic/:skillId/study",
    );
    expect(rules.every((r) => r.permanent)).toBe(true);
  });
});
