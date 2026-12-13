import { describe, expect, it } from "vitest";
import { closeTargetFor } from "./close-target";

describe("closeTargetFor", () => {
  it("closes a module page back to the tree", () => {
    expect(closeTargetFor("/tree/android/junior/module/junior-osnovy")).toEqual({
      href: "/tree/android/junior",
      label: "Назад к дереву",
    });
  });

  it("closes module study back to its module page", () => {
    expect(
      closeTargetFor("/tree/android/junior/module/junior-osnovy/study"),
    ).toEqual({
      href: "/tree/android/junior/module/junior-osnovy",
      label: "Назад к модулю",
    });
  });

  it("closes topic study back to the tree", () => {
    expect(
      closeTargetFor("/tree/android/junior/topic/junior-kotlin-sintaks/study"),
    ).toEqual({
      href: "/tree/android/junior",
      label: "Назад к дереву",
    });
  });

  it("normalises a trailing slash", () => {
    expect(closeTargetFor("/tree/android/junior/module/junior-osnovy/")).toEqual({
      href: "/tree/android/junior",
      label: "Назад к дереву",
    });
  });

  it("has no close button on other pages", () => {
    for (const path of [
      "/",
      "/dashboard",
      "/tree/android/junior",
      "/tree/android/junior/topic/junior-kotlin-sintaks",
    ]) {
      expect(closeTargetFor(path), path).toBeNull();
    }
  });
});
