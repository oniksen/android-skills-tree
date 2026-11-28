import { describe, it, expect } from "vitest";
import manifest from "@/app/manifest";

describe("manifest", () => {
  const m = manifest();

  it("uses the paper theme and background colors", () => {
    expect(m.theme_color).toBe("#faf9f5");
    expect(m.background_color).toBe("#faf9f5");
  });

  it("lists the svg, two any PNGs and one maskable PNG", () => {
    const icons = m.icons ?? [];
    expect(icons.map((i) => i.src)).toEqual([
      "/icon.svg",
      "/icon-192.png",
      "/icon-512.png",
      "/icon-maskable-512.png",
    ]);
    expect(icons.filter((i) => i.purpose === "maskable")).toHaveLength(1);
  });
});
