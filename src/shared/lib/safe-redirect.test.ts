import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "./safe-redirect";

describe("safeRedirectPath", () => {
  it("keeps an internal path", () => {
    expect(safeRedirectPath("/tree/android/junior")).toBe("/tree/android/junior");
    expect(safeRedirectPath("/dashboard?tab=x")).toBe("/dashboard?tab=x");
  });

  it.each([
    null,
    undefined,
    "",
    "dashboard",
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "javascript:alert(1)",
  ])("falls back for %s", (value) => {
    expect(safeRedirectPath(value)).toBe("/dashboard");
  });
});
