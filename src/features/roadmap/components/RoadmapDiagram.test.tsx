import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import RoadmapDiagram, {
  edgeKey,
  edgeOpacity,
  edgeViewState,
} from "./RoadmapDiagram";
import type { RoadmapGraph } from "@/core/domain/roadmap-graph";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

const graph: RoadmapGraph = {
  directionId: "android",
  directionName: "Android",
  layers: 2,
  edges: [{ from: "junior-osnovy-perem", to: "junior-osnovy-tipy", kind: "prerequisite" }],
  nodes: [
    {
      skillId: "junior-osnovy-perem",
      name: "Переменные",
      categoryId: "junior-osnovy",
      categoryName: "Основы",
      directionId: "android",
      grade: "junior",
      status: "done",
      completionPercent: 100,
      requiredForLevelUp: true,
      layer: 0,
      row: 0,
    },
    {
      skillId: "junior-osnovy-tipy",
      name: "Типы данных",
      categoryId: "junior-osnovy",
      categoryName: "Основы",
      directionId: "android",
      grade: "junior",
      status: "remaining",
      completionPercent: 0,
      requiredForLevelUp: false,
      layer: 1,
      row: 0,
    },
  ],
};

describe("RoadmapDiagram", () => {
  it("renders the direction band, nodes and an arrow marker", () => {
    const html = renderToStaticMarkup(<RoadmapDiagram graph={graph} />);
    expect(html).toContain("Android");
    expect(html).toContain("Переменные");
    expect(html).toContain("Типы данных");
    expect(html).toContain('role="link"');
    expect(html).toContain("marker-end");
  });

  it("labels a node with its name and completion percent", () => {
    const html = renderToStaticMarkup(<RoadmapDiagram graph={graph} />);
    expect(html).toContain('aria-label="Переменные, 100%"');
    expect(html).toContain('aria-label="Типы данных, 0%, дополнительный навык"');
  });

  it("marks an optional skill with a dashed stroke and keeps required solid", () => {
    const html = renderToStaticMarkup(<RoadmapDiagram graph={graph} />);
    expect(html).toContain('stroke-dasharray="5 4"');
    expect((html.match(/stroke-dasharray="5 4"/g) ?? []).length).toBe(1);
  });

  it("makes the scroll container full-bleed via the measured CSS vars", () => {
    const html = renderToStaticMarkup(<RoadmapDiagram graph={graph} />);
    expect(html).toContain("--roadmap-bleed-left");
    expect(html).toContain("--roadmap-bleed-right");
  });

  it("explains the edge styles in the legend", () => {
    const html = renderToStaticMarkup(<RoadmapDiagram graph={graph} />);
    expect(html).toContain("Сплошная стрелка — строгая зависимость");
    expect(html).toContain("related_to");
  });

  it("hides soft edges in strict-only mode", () => {
    const html = renderToStaticMarkup(
      <RoadmapDiagram
        graph={{
          ...graph,
          edges: [
            { from: "junior-osnovy-perem", to: "junior-osnovy-tipy", kind: "prerequisite" },
            { from: "junior-osnovy-perem", to: "junior-osnovy-tipy", kind: "recommended_before" },
          ],
        }}
        strictOnly
      />,
    );
    expect((html.match(/data-edge-hit="true"/g) ?? []).length).toBe(1);
    expect(html).not.toContain('stroke-dasharray="4 4"');
  });

  it("shows a message for an empty graph", () => {
    const html = renderToStaticMarkup(
      <RoadmapDiagram graph={{ ...graph, nodes: [], edges: [], layers: 0 }} />,
    );
    expect(html).not.toContain("<svg");
    expect(html).toContain("Нет навыков");
  });

  it("keeps a long name in the title while the visible text is truncated", () => {
    const longName = "Очень длинное название навыка, которое не должно ломать раскладку узла";
    const html = renderToStaticMarkup(
      <RoadmapDiagram
        graph={{
          ...graph,
          nodes: [{ ...graph.nodes[0], name: longName }],
          edges: [],
        }}
      />,
    );
    expect(html).toContain(`<title>${longName}</title>`);
    expect(html).toContain("…");
    expect((html.match(/<tspan/g) ?? []).length).toBeGreaterThan(1);
  });

  it("renders a hit area and a title for every edge", () => {
    const html = renderToStaticMarkup(<RoadmapDiagram graph={graph} />);
    expect(html).toContain('data-edge-hit="true"');
    expect(html).toContain("Переменные → Типы данных");
  });

  it("renders one arrow marker per link kind", () => {
    const html = renderToStaticMarkup(<RoadmapDiagram graph={graph} />);
    for (const kind of [
      "prerequisite",
      "progression",
      "recommended_before",
      "related_to",
    ]) {
      expect(html).toContain(`id="roadmap-arrow-${kind}"`);
    }
  });

  it("dims the edges that are not hovered", () => {
    expect(edgeOpacity(null, "a")).toBe(1);
    expect(edgeOpacity("a", "a")).toBe(1);
    expect(edgeOpacity("a", "b")).toBe(0.15);
  });

  it("keeps related_to hidden until its node or itself is hovered", () => {
    const edge = { from: "a", to: "b", kind: "related_to" as const };
    const base = { activeKey: null, hoveredNode: null, strictOnly: false };
    expect(edgeViewState(edge, base).visible).toBe(false);
    expect(edgeViewState(edge, { ...base, hoveredNode: "a" }).visible).toBe(true);
    expect(edgeViewState(edge, { ...base, hoveredNode: "b" }).visible).toBe(true);
    expect(
      edgeViewState(edge, { ...base, activeKey: edgeKey(edge) }).visible,
    ).toBe(true);
  });

  it("hides soft edges in strict-only mode", () => {
    const edge = { from: "a", to: "b", kind: "recommended_before" as const };
    expect(
      edgeViewState(edge, {
        activeKey: null,
        hoveredNode: null,
        strictOnly: true,
      }).visible,
    ).toBe(false);
    expect(
      edgeViewState(edge, {
        activeKey: null,
        hoveredNode: null,
        strictOnly: false,
      }).visible,
    ).toBe(true);
  });
});
