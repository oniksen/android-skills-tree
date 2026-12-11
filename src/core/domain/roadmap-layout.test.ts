import { describe, expect, it } from "vitest";
import { buildRoadmapGraph } from "./roadmap-graph";
import {
  buildRoadmapLayout,
  segmentCrossesBox,
} from "./roadmap-layout";
import { ROADMAP_LINKS } from "@/data/roadmap-links";

function graphFor(directionId: string) {
  return buildRoadmapGraph({
    directionId,
    assessmentMap: {},
    links: ROADMAP_LINKS,
  });
}

describe("roadmap layout", () => {
  it("routes every edge orthogonally", () => {
    for (const directionId of ["android", "kmp", "graphics", "hardware", "enterprise", "form_factors"]) {
      const layout = buildRoadmapLayout(graphFor(directionId));
      for (const route of layout.routes) {
        for (let index = 1; index < route.points.length; index += 1) {
          const [x1, y1] = route.points[index - 1];
          const [x2, y2] = route.points[index];
          expect(x1 === x2 || y1 === y2, `${directionId}: ${route.from}->${route.to}`).toBe(true);
        }
      }
    }
  });

  it("never lets an edge cross a node box", () => {
    for (const directionId of ["android", "kmp", "graphics", "hardware", "enterprise", "form_factors"]) {
      const layout = buildRoadmapLayout(graphFor(directionId));

      for (const route of layout.routes) {
        for (let index = 1; index < route.points.length; index += 1) {
          for (const [skillId, box] of Object.entries(layout.boxes)) {
            if (skillId === route.from || skillId === route.to) continue;
            expect(
              segmentCrossesBox(route.points[index - 1], route.points[index], box),
              `${directionId}: ${route.from}->${route.to} crosses ${skillId}`,
            ).toBe(false);
          }
        }
      }
    }
  });

  it("gives every node a box within the canvas", () => {
    const layout = buildRoadmapLayout(graphFor("android"));
    for (const [skillId, box] of Object.entries(layout.boxes)) {
      expect(box.x + box.w, skillId).toBeLessThanOrEqual(layout.width);
      expect(box.y + box.h, skillId).toBeLessThanOrEqual(layout.height);
    }
  });
});
