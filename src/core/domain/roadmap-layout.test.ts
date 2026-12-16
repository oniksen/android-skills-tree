import { describe, expect, it } from "vitest";
import { buildRoadmapGraph, type RoadmapGraph } from "./roadmap-graph";
import {
  buildRoadmapLayout,
  routeToPath,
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

function node(skillId: string, layer: number, row: number) {
  return {
    skillId,
    name: skillId,
    categoryId: "c",
    categoryName: "C",
    directionId: "android",
    grade: "junior",
    status: "remaining" as const,
    completionPercent: 0,
    requiredForLevelUp: true,
    layer,
    row,
  };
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

  it("keeps every route inside the block of nodes it passes", () => {
    const graph = buildRoadmapGraph({
      levelId: "junior",
      assessmentMap: {},
      links: ROADMAP_LINKS,
    });
    const layout = buildRoadmapLayout(graph);
    const boxes = Object.values(layout.boxes);
    const maxBottom = Math.max(...boxes.map((box) => box.y + box.h));
    const minTop = Math.min(...boxes.map((box) => box.y));

    for (const route of layout.routes) {
      for (const [, y] of route.points) {
        expect(y, `${route.from}->${route.to}`).toBeLessThanOrEqual(maxBottom + 20);
        expect(y, `${route.from}->${route.to}`).toBeGreaterThanOrEqual(minTop - 20);
      }

      const portYs = new Set([
        route.points[0][1],
        route.points[route.points.length - 1][1],
      ]);
      for (let index = 1; index < route.points.length; index += 1) {
        const [x1, y] = route.points[index - 1];
        const [x2] = route.points[index];
        if (x1 === x2 || portYs.has(y)) continue;
        const minX = Math.min(x1, x2);
        const maxX = Math.max(x1, x2);
        const spanned = boxes.filter(
          (box) => box.x + box.w > minX && box.x < maxX,
        );
        if (spanned.length === 0) continue;
        const top = Math.min(...spanned.map((box) => box.y));
        const bottom = Math.max(...spanned.map((box) => box.y + box.h));
        expect(y, `${route.from}->${route.to}`).toBeGreaterThanOrEqual(top - 20);
        expect(y, `${route.from}->${route.to}`).toBeLessThanOrEqual(bottom + 20);
      }
    }
  });

  it("never lets two vertical runs overlap in the same channel", () => {
    const graph = buildRoadmapGraph({
      levelId: "junior",
      assessmentMap: {},
      links: ROADMAP_LINKS,
    });
    const layout = buildRoadmapLayout(graph);
    const verticals: { x: number; from: number; to: number }[] = [];

    for (const route of layout.routes) {
      for (let index = 1; index < route.points.length; index += 1) {
        const [x1, y1] = route.points[index - 1];
        const [x2, y2] = route.points[index];
        if (x1 === x2 && y1 !== y2) {
          verticals.push({ x: x1, from: Math.min(y1, y2), to: Math.max(y1, y2) });
        }
      }
    }

    for (let i = 0; i < verticals.length; i += 1) {
      for (let j = i + 1; j < verticals.length; j += 1) {
        const a = verticals[i];
        const b = verticals[j];
        if (a.x !== b.x) continue;
        const overlap = Math.min(a.to, b.to) - Math.max(a.from, b.from);
        expect(
          overlap,
          `x=${a.x}: ${a.from}..${a.to} vs ${b.from}..${b.to}`,
        ).toBeLessThanOrEqual(0);
      }
    }
  });

  it("draws a straight route when source and target share a row", () => {
    const graph: RoadmapGraph = {
      directionId: "android",
      directionName: "Android",
      layers: 3,
      edges: [{ from: "a", to: "b", kind: "prerequisite" }],
      nodes: [node("a", 0, 0), node("b", 2, 0)],
    };
    const layout = buildRoadmapLayout(graph);
    const route = layout.routes[0];
    expect(new Set(route.points.map(([, y]) => y)).size).toBe(1);

    const length = route.points.slice(1).reduce((sum, [x, y], index) => {
      const [px, py] = route.points[index];
      return sum + Math.abs(x - px) + Math.abs(y - py);
    }, 0);
    const [startX] = route.points[0];
    const [endX] = route.points[route.points.length - 1];
    expect(length).toBe(endX - startX);
  });
});

describe("routeToPath", () => {
  it("returns a plain line for two points", () => {
    expect(routeToPath([[0, 0], [10, 0]])).toBe("M 0 0 L 10 0");
  });

  it("rounds a corner with a quadratic curve while keeping the endpoints", () => {
    const d = routeToPath([[0, 0], [10, 0], [10, 10]]);
    expect(d.startsWith("M 0 0")).toBe(true);
    expect(d.endsWith("L 10 10")).toBe(true);
    expect(d).toContain("Q 10 0");
  });

  it("caps the corner radius on short segments", () => {
    const d = routeToPath([[0, 0], [2, 0], [2, 20]]);
    expect(d).toContain("L 1 0");
    expect(d).toContain("Q 2 0 2 1");
  });
});
