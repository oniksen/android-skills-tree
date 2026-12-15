import { describe, expect, it } from "vitest";
import { isProtectedPath } from "./access-policy";

describe("isProtectedPath", () => {
  it.each(["/", "/login", "/login/", "/manifest.webmanifest"])(
    "leaves %s public",
    (path) => {
      expect(isProtectedPath(path)).toBe(false);
    },
  );

  it.each([
    "/dashboard",
    "/dashboard/",
    "/projects",
    "/roadmap",
    "/shop",
    "/quiz",
    "/achievements",
    "/profile",
    "/profile/settings",
    "/tree",
    "/tree/",
    "/tree/android",
    "/tree/android/junior",
    "/tree/android/junior/module/junior-osnovy",
    "/tree/android/junior/topic/junior-osnovy-perem",
    "/tree/android/junior/module/junior-osnovy/study",
    "/tree/android/junior/topic/junior-osnovy-perem/study",
    "/tree/android/junior/category/junior-osnovy/study",
    "/treehouse",
    "/unknown-route",
  ])("requires a session for %s", (path) => {
    expect(isProtectedPath(path)).toBe(true);
  });
});
