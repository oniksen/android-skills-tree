import { describe, expect, it } from "vitest";
import { isProtectedPath } from "./access-policy";

describe("isProtectedPath", () => {
  it.each([
    "/dashboard",
    "/dashboard/",
    "/projects",
    "/projects/any",
    "/roadmap",
    "/shop",
    "/quiz",
    "/achievements",
    "/profile",
    "/profile/settings",
  ])("protects the main menu route %s", (path) => {
    expect(isProtectedPath(path)).toBe(true);
  });

  it.each([
    "/tree",
    "/tree/",
    "/tree/android",
    "/tree/android/junior",
    "/tree/android/junior/module/junior-osnovy",
    "/tree/android/junior/module/junior-osnovy/",
    "/tree/android/junior/topic/junior-osnovy-perem",
  ])("keeps the skill tree browsable without auth: %s", (path) => {
    expect(isProtectedPath(path)).toBe(false);
  });

  it.each([
    "/tree/android/junior/module/junior-osnovy/study",
    "/tree/android/junior/module/junior-osnovy/study/",
    "/tree/android/junior/topic/junior-osnovy-perem/study",
    "/tree/android/junior/category/junior-osnovy/study",
    "/tree/android/junior/skill/junior-osnovy-perem/study",
  ])("protects the study material route %s", (path) => {
    expect(isProtectedPath(path)).toBe(true);
  });

  it.each(["/", "/login", "/login/", "/manifest.webmanifest"])(
    "leaves %s public",
    (path) => {
      expect(isProtectedPath(path)).toBe(false);
    },
  );

  it("does not treat a route sharing a prefix as protected", () => {
    expect(isProtectedPath("/treehouse")).toBe(false);
    expect(isProtectedPath("/dashboarding")).toBe(false);
  });
});
