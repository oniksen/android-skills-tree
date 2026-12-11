import type { RoadmapGraph, RoadmapGraphNode } from "./roadmap-graph";

export const NODE_W = 200;
export const NODE_H = 56;
export const LINE_H = 16;
export const MAX_LINES = 3;
export const MAX_LINE_CHARS = 20;
export const LAYER_GAP = 120;
export const ROW_GAP = 28;
export const PADDING = 24;
export const HEADER_H = 48;

export interface RoadmapNodeBox {
  x: number;
  y: number;
  w: number;
  h: number;
  lines: string[];
}

export interface RoadmapEdgeRoute {
  from: string;
  to: string;
  /** Orthogonal polyline: every consecutive pair shares x or y. */
  points: [number, number][];
}

export interface RoadmapLayout {
  boxes: Record<string, RoadmapNodeBox>;
  routes: RoadmapEdgeRoute[];
  width: number;
  height: number;
}

export function wrapRoadmapName(name: string): string[] {
  const words = name.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  const finish = (truncated: boolean): string[] => {
    if (!truncated) return lines;
    const lastIndex = lines.length - 1;
    const last = lines[lastIndex] ?? "";
    const clipped =
      last.length >= MAX_LINE_CHARS
        ? last.slice(0, MAX_LINE_CHARS - 1)
        : last;
    return [...lines.slice(0, lastIndex), `${clipped}…`];
  };

  for (const word of words) {
    let rest = word;
    while (rest.length > 0) {
      const candidate = current ? `${current} ${rest}` : rest;
      if (candidate.length <= MAX_LINE_CHARS) {
        current = candidate;
        rest = "";
        break;
      }
      if (current) {
        lines.push(current);
        current = "";
        if (lines.length >= MAX_LINES) return finish(true);
        continue;
      }
      if (lines.length >= MAX_LINES) return finish(true);
      lines.push(rest.slice(0, MAX_LINE_CHARS));
      rest = rest.slice(MAX_LINE_CHARS);
    }
  }

  if (current) {
    if (lines.length >= MAX_LINES) return finish(true);
    lines.push(current);
  }

  return lines.length > 0 ? lines : [name];
}

function routeFor(
  from: RoadmapNodeBox,
  to: RoadmapNodeBox,
  bottomLane: number,
  laneOffset: number,
): [number, number][] {
  const y1 = from.y + from.h / 2;
  const y2 = to.y + to.h / 2;
  const adjacent =
    Math.abs(to.x - from.x) === NODE_W + LAYER_GAP && from.x !== to.x;

  if (adjacent) {
    const forward = to.x > from.x;
    const startX = forward ? from.x + from.w : from.x;
    const endX = forward ? to.x : to.x + to.w;
    const midX = forward
      ? from.x + from.w + LAYER_GAP / 2
      : from.x - LAYER_GAP / 2;
    return [
      [startX, y1],
      [midX, y1],
      [midX, y2],
      [endX, y2],
    ];
  }

  const lane = bottomLane + laneOffset;

  // Every non-adjacent route leaves the source into the empty channel next to
  // its layer, drops to a reserved lane below the canvas, travels horizontally
  // there and rises into the target from the channel next to the target layer.
  if (from.x === to.x) {
    const lane1X = from.x + from.w + LAYER_GAP / 2;
    const lane2X = to.x + to.w + LAYER_GAP / 2;
    return [
      [from.x + from.w, y1],
      [lane1X, y1],
      [lane1X, lane],
      [lane2X, lane],
      [lane2X, y2],
      [to.x + to.w, y2],
    ];
  }

  const forward = to.x > from.x;
  const startX = forward ? from.x + from.w : from.x;
  const endX = forward ? to.x : to.x + to.w;
  const lane1X = forward
    ? from.x + from.w + LAYER_GAP / 2
    : from.x - LAYER_GAP / 2;
  const lane2X = forward
    ? to.x - LAYER_GAP / 2
    : to.x + to.w + LAYER_GAP / 2;

  return [
    [startX, y1],
    [lane1X, y1],
    [lane1X, lane],
    [lane2X, lane],
    [lane2X, y2],
    [endX, y2],
  ];
}

export function buildRoadmapLayout(graph: RoadmapGraph): RoadmapLayout {
  const boxes: Record<string, RoadmapNodeBox> = {};
  const byLayer = new Map<number, RoadmapGraphNode[]>();
  for (const node of graph.nodes) {
    byLayer.set(node.layer, [...(byLayer.get(node.layer) ?? []), node]);
  }

  let maxRight = PADDING;
  let maxBottom = PADDING + HEADER_H;

  for (const [layer, nodes] of byLayer) {
    const x = PADDING + layer * (NODE_W + LAYER_GAP);
    let y = PADDING + HEADER_H;
    const sorted = [...nodes].sort((a, b) => a.row - b.row);

    for (const node of sorted) {
      const lines = wrapRoadmapName(node.name);
      const h = NODE_H + (lines.length - 1) * LINE_H;
      boxes[node.skillId] = { x, y, w: NODE_W, h, lines };
      y += h + ROW_GAP;
      maxRight = Math.max(maxRight, x + NODE_W);
    }

    maxBottom = Math.max(maxBottom, y - ROW_GAP);
  }

  const routes: RoadmapEdgeRoute[] = [];
  const bottomLane = maxBottom + ROW_GAP;
  graph.edges.forEach((edge, index) => {
    const from = boxes[edge.from];
    const to = boxes[edge.to];
    if (!from || !to) return;
    routes.push({
      from: edge.from,
      to: edge.to,
      points: routeFor(from, to, bottomLane, (index % 8) * 6),
    });
  });

  return {
    boxes,
    routes,
    width: maxRight + PADDING,
    height: bottomLane + ROW_GAP + 8 * 6,
  };
}

export function routeToPath(points: [number, number][]): string {
  return points
    .map(([x, y], index) => `${index === 0 ? "M" : "L"} ${x} ${y}`)
    .join(" ");
}

function pointInBox(
  x: number,
  y: number,
  box: { x: number; y: number; w: number; h: number },
): boolean {
  return x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
}

/**
 * True when a segment passes through the interior of a node box. Touching a
 * border is allowed: edges start and end on the node boundary.
 */
export function segmentCrossesBox(
  [x1, y1]: [number, number],
  [x2, y2]: [number, number],
  box: RoadmapNodeBox,
): boolean {
  const left = box.x + 0.5;
  const right = box.x + box.w - 0.5;
  const top = box.y + 0.5;
  const bottom = box.y + box.h - 0.5;
  const inner = { x: left, y: top, w: right - left, h: bottom - top };

  if (x1 === x2) {
    const minY = Math.min(y1, y2);
    const maxY = Math.max(y1, y2);
    return x1 > inner.x && x1 < inner.x + inner.w && maxY > inner.y && minY < inner.y + inner.h;
  }

  if (y1 === y2) {
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    return y1 > inner.y && y1 < inner.y + inner.h && maxX > inner.x && minX < inner.x + inner.w;
  }

  return pointInBox(x1, y1, inner) || pointInBox(x2, y2, inner);
}
