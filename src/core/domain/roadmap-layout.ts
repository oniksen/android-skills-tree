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

const CHANNEL_LANES = 9;
const CHANNEL_LANE_GAP = 8;

function columnX(layer: number): number {
  return PADDING + layer * (NODE_W + LAYER_GAP);
}

function channelX(channel: number, lane: number): number {
  const center = columnX(channel) + NODE_W + LAYER_GAP / 2;
  return (
    center +
    ((lane % CHANNEL_LANES) - Math.floor(CHANNEL_LANES / 2)) * CHANNEL_LANE_GAP
  );
}

function takeChannelX(channel: number, lanes: Map<number, number>): number {
  const lane = lanes.get(channel) ?? 0;
  lanes.set(channel, lane + 1);
  return channelX(channel, lane);
}

function isFreeAt(boxes: RoadmapNodeBox[], y: number): boolean {
  return boxes.every((box) => y < box.y || y > box.y + box.h);
}

/** Horizontal lanes that are free across a whole column: above, between and below its boxes. */
function columnLanes(boxes: RoadmapNodeBox[], extra: number[]): number[] {
  if (boxes.length === 0) return extra;
  const sorted = [...boxes].sort((a, b) => a.y - b.y);
  const lanes: number[] = [sorted[0].y - ROW_GAP / 2];
  for (let index = 1; index < sorted.length; index += 1) {
    const previous = sorted[index - 1];
    lanes.push((previous.y + previous.h + sorted[index].y) / 2);
  }
  const last = sorted[sorted.length - 1];
  lanes.push(last.y + last.h + ROW_GAP / 2);
  for (const y of extra) {
    if (isFreeAt(sorted, y)) lanes.push(y);
  }
  return [...new Set(lanes)].sort((a, b) => a - b);
}

/**
 * Picks the y at which the route crosses each intermediate column. Horizontal
 * travel has a fixed length, so the shortest route minimizes the vertical
 * travel between crossings.
 */
function chooseCrossings(
  startY: number,
  endY: number,
  columns: number[][],
): number[] {
  if (columns.length === 0) return [];
  let states = [{ y: startY, cost: 0, path: [] as number[] }];
  for (const lanes of columns) {
    const previousStates = states;
    states = lanes.map((y) => {
      let best = previousStates[0];
      let bestCost = best.cost + Math.abs(y - best.y);
      for (const state of previousStates) {
        const cost = state.cost + Math.abs(y - state.y);
        if (cost < bestCost) {
          best = state;
          bestCost = cost;
        }
      }
      return { y, cost: bestCost, path: [...best.path, y] };
    });
  }
  let best = states[0];
  let bestCost = best.cost + Math.abs(endY - best.y);
  for (const state of states) {
    const cost = state.cost + Math.abs(endY - state.y);
    if (cost < bestCost) {
      best = state;
      bestCost = cost;
    }
  }
  return best.path;
}

function simplifyRoute(points: [number, number][]): [number, number][] {
  const deduped: [number, number][] = [];
  for (const point of points) {
    const last = deduped[deduped.length - 1];
    if (last && last[0] === point[0] && last[1] === point[1]) continue;
    deduped.push(point);
  }
  if (deduped.length <= 2) return deduped;

  const result: [number, number][] = [deduped[0]];
  for (let index = 1; index < deduped.length - 1; index += 1) {
    const [previousX, previousY] = result[result.length - 1];
    const [x, y] = deduped[index];
    const [nextX, nextY] = deduped[index + 1];
    if ((previousX === x && x === nextX) || (previousY === y && y === nextY)) {
      continue;
    }
    result.push(deduped[index]);
  }
  result.push(deduped[deduped.length - 1]);
  const first = result[0];
  const last = result[result.length - 1];
  if (result.length > 1 && first[0] === last[0] && first[1] === last[1]) {
    result.pop();
  }
  return result;
}

function routeFor(
  from: RoadmapNodeBox,
  to: RoadmapNodeBox,
  fromLayer: number,
  toLayer: number,
  boxesByLayer: Map<number, RoadmapNodeBox[]>,
  channelLanes: Map<number, number>,
): [number, number][] {
  const y1 = from.y + from.h / 2;
  const y2 = to.y + to.h / 2;

  if (fromLayer === toLayer) {
    const x = takeChannelX(fromLayer, channelLanes);
    return simplifyRoute([
      [from.x + from.w, y1],
      [x, y1],
      [x, y2],
      [to.x + to.w, y2],
    ]);
  }

  const forward = toLayer > fromLayer;
  const startX = forward ? from.x + from.w : from.x;
  const endX = forward ? to.x : to.x + to.w;
  const crossedLayers: number[] = [];
  if (forward) {
    for (let layer = fromLayer + 1; layer < toLayer; layer += 1) {
      crossedLayers.push(layer);
    }
  } else {
    for (let layer = fromLayer - 1; layer > toLayer; layer -= 1) {
      crossedLayers.push(layer);
    }
  }

  const crossings = chooseCrossings(
    y1,
    y2,
    crossedLayers.map((layer) =>
      columnLanes(boxesByLayer.get(layer) ?? [], [y1, y2]),
    ),
  );

  // Vertical runs stay in the free channel beside a column; horizontal runs
  // cross one column at a time through a lane that column leaves free.
  const points: [number, number][] = [[startX, y1]];
  let channel = forward ? fromLayer : fromLayer - 1;
  let x = takeChannelX(channel, channelLanes);
  points.push([x, y1]);
  crossedLayers.forEach((layer, index) => {
    const y = crossings[index];
    points.push([x, y]);
    channel = forward ? layer : layer - 1;
    x = takeChannelX(channel, channelLanes);
    points.push([x, y]);
  });
  points.push([x, y2]);
  points.push([endX, y2]);
  return simplifyRoute(points);
}

export function buildRoadmapLayout(graph: RoadmapGraph): RoadmapLayout {
  const boxes: Record<string, RoadmapNodeBox> = {};
  const boxesByLayer = new Map<number, RoadmapNodeBox[]>();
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
    const layerBoxes: RoadmapNodeBox[] = [];

    for (const node of sorted) {
      const lines = wrapRoadmapName(node.name);
      const h = NODE_H + (lines.length - 1) * LINE_H;
      const box = { x, y, w: NODE_W, h, lines };
      boxes[node.skillId] = box;
      layerBoxes.push(box);
      y += h + ROW_GAP;
      maxRight = Math.max(maxRight, x + NODE_W);
    }

    boxesByLayer.set(layer, layerBoxes);
    maxBottom = Math.max(maxBottom, y - ROW_GAP);
  }

  const layerBySkill = new Map(
    graph.nodes.map((node) => [node.skillId, node.layer] as const),
  );
  const channelLanes = new Map<number, number>();
  const routes: RoadmapEdgeRoute[] = [];
  const routed = new Set<string>();

  for (const edge of graph.edges) {
    if (edge.from === edge.to) continue;
    const pair = `${edge.from}->${edge.to}`;
    if (routed.has(pair)) continue;
    routed.add(pair);

    const from = boxes[edge.from];
    const to = boxes[edge.to];
    const fromLayer = layerBySkill.get(edge.from);
    const toLayer = layerBySkill.get(edge.to);
    if (!from || !to || fromLayer === undefined || toLayer === undefined) {
      continue;
    }

    const points = routeFor(
      from,
      to,
      fromLayer,
      toLayer,
      boxesByLayer,
      channelLanes,
    );
    for (const [x, y] of points) {
      maxRight = Math.max(maxRight, x);
      maxBottom = Math.max(maxBottom, y);
    }
    routes.push({ from: edge.from, to: edge.to, points });
  }

  return {
    boxes,
    routes,
    width: maxRight + PADDING,
    height: maxBottom + PADDING,
  };
}

const CORNER_RADIUS = 12;

/** Orthogonal polyline as an SVG path with rounded elbows. */
export function routeToPath(points: [number, number][]): string {
  if (points.length === 0) return "";
  const [startX, startY] = points[0];
  let d = `M ${startX} ${startY}`;

  for (let index = 1; index < points.length - 1; index += 1) {
    const [previousX, previousY] = points[index - 1];
    const [x, y] = points[index];
    const [nextX, nextY] = points[index + 1];
    const incoming = Math.hypot(x - previousX, y - previousY);
    const outgoing = Math.hypot(nextX - x, nextY - y);
    const collinear =
      (previousX === x && x === nextX) || (previousY === y && y === nextY);

    if (collinear || incoming === 0 || outgoing === 0) {
      d += ` L ${x} ${y}`;
      continue;
    }

    const radius = Math.min(CORNER_RADIUS, incoming / 2, outgoing / 2);
    const beforeX = x + ((previousX - x) / incoming) * radius;
    const beforeY = y + ((previousY - y) / incoming) * radius;
    const afterX = x + ((nextX - x) / outgoing) * radius;
    const afterY = y + ((nextY - y) / outgoing) * radius;
    d += ` L ${beforeX} ${beforeY} Q ${x} ${y} ${afterX} ${afterY}`;
  }

  const [endX, endY] = points[points.length - 1];
  d += ` L ${endX} ${endY}`;
  return d;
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
