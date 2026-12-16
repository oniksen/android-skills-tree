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

const CHANNEL_LANES = 15;
const CHANNEL_LANE_GAP = 8;

interface ChannelUse {
  lane: number;
  from: number;
  to: number;
}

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

/**
 * Picks a lane in the channel whose vertical span does not overlap an already
 * routed run. Every lane busy falls back to the least crowded one.
 */
function allocateChannelX(
  channel: number,
  fromY: number,
  toY: number,
  uses: Map<number, ChannelUse[]>,
): number {
  const minY = Math.min(fromY, toY);
  const maxY = Math.max(fromY, toY);
  const entries = uses.get(channel) ?? [];
  const overlaps = (entry: ChannelUse) => entry.to > minY && entry.from < maxY;

  let lane = 0;
  while (
    lane < CHANNEL_LANES &&
    entries.some((entry) => entry.lane === lane && overlaps(entry))
  ) {
    lane += 1;
  }

  if (lane === CHANNEL_LANES) {
    let bestLane = 0;
    let bestCount = Number.POSITIVE_INFINITY;
    for (let candidate = 0; candidate < CHANNEL_LANES; candidate += 1) {
      const count = entries.filter(
        (entry) => entry.lane === candidate && overlaps(entry),
      ).length;
      if (count < bestCount) {
        bestCount = count;
        bestLane = candidate;
      }
    }
    lane = bestLane;
  }

  entries.push({ lane, from: minY, to: maxY });
  uses.set(channel, entries);
  return channelX(channel, lane);
}

function isFreeAt(boxes: RoadmapNodeBox[], y: number): boolean {
  return boxes.every((box) => y < box.y || y > box.y + box.h);
}

/** Horizontal lanes that are free across a whole column: above, between and below its boxes. */
function columnGapCenters(boxes: RoadmapNodeBox[]): number[] {
  if (boxes.length === 0) return [];
  const sorted = [...boxes].sort((a, b) => a.y - b.y);
  const lanes: number[] = [sorted[0].y - ROW_GAP / 2];
  for (let index = 1; index < sorted.length; index += 1) {
    const previous = sorted[index - 1];
    lanes.push((previous.y + previous.h + sorted[index].y) / 2);
  }
  const last = sorted[sorted.length - 1];
  lanes.push(last.y + last.h + ROW_GAP / 2);
  return lanes;
}

function columnLanes(
  boxes: RoadmapNodeBox[],
  extra: number[],
  base: number[],
): number[] {
  const lanes = [...base];
  for (const y of extra) {
    if (isFreeAt(boxes, y)) lanes.push(y);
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

  let previousYs = [startY];
  let previousCosts = [0];
  const backpointers: number[][] = [];

  for (const lanes of columns) {
    const bestPrevious: number[] = [];
    const costs = lanes.map((y) => {
      let best = 0;
      let bestCost = previousCosts[0] + Math.abs(y - previousYs[0]);
      for (let index = 1; index < previousYs.length; index += 1) {
        const cost = previousCosts[index] + Math.abs(y - previousYs[index]);
        if (cost < bestCost) {
          best = index;
          bestCost = cost;
        }
      }
      bestPrevious.push(best);
      return bestCost;
    });
    backpointers.push(bestPrevious);
    previousYs = lanes;
    previousCosts = costs;
  }

  let index = 0;
  let bestCost = previousCosts[0] + Math.abs(endY - previousYs[0]);
  for (let candidate = 1; candidate < previousYs.length; candidate += 1) {
    const cost = previousCosts[candidate] + Math.abs(endY - previousYs[candidate]);
    if (cost < bestCost) {
      index = candidate;
      bestCost = cost;
    }
  }

  const path: number[] = [];
  for (let column = columns.length - 1; column >= 0; column -= 1) {
    path.unshift(columns[column][index]);
    index = backpointers[column][index];
  }
  return path;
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
  return result;
}

function routeFor(
  from: RoadmapNodeBox,
  to: RoadmapNodeBox,
  fromLayer: number,
  toLayer: number,
  boxesByLayer: Map<number, RoadmapNodeBox[]>,
  baseLanesByLayer: Map<number, number[]>,
  channelUses: Map<number, ChannelUse[]>,
): [number, number][] {
  const y1 = from.y + from.h / 2;
  const y2 = to.y + to.h / 2;
  const forward = toLayer > fromLayer;
  const sameLayer = fromLayer === toLayer;
  const startX = sameLayer || forward ? from.x + from.w : from.x;
  const endX = sameLayer || forward ? to.x : to.x + to.w;

  const crossedLayers: number[] = [];
  if (forward) {
    for (let layer = fromLayer + 1; layer < toLayer; layer += 1) {
      crossedLayers.push(layer);
    }
  } else if (!sameLayer) {
    for (let layer = fromLayer - 1; layer > toLayer; layer -= 1) {
      crossedLayers.push(layer);
    }
  }

  const crossings = chooseCrossings(
    y1,
    y2,
    crossedLayers.map((layer) =>
      columnLanes(
        boxesByLayer.get(layer) ?? [],
        [y1, y2],
        baseLanesByLayer.get(layer) ?? [],
      ),
    ),
  );

  const ys = [y1, ...crossings, y2];
  const channels: number[] = [];
  if (sameLayer) {
    channels.push(fromLayer);
  } else if (forward) {
    channels.push(fromLayer);
    for (const layer of crossedLayers) channels.push(layer);
  } else {
    channels.push(fromLayer - 1);
    for (const layer of crossedLayers) channels.push(layer - 1);
  }

  // Vertical runs stay in the free channel beside a column; horizontal runs
  // cross one column at a time through a lane that column leaves free.
  const points: [number, number][] = [[startX, y1]];
  channels.forEach((channel, index) => {
    const x = allocateChannelX(channel, ys[index], ys[index + 1], channelUses);
    points.push([x, ys[index]]);
    points.push([x, ys[index + 1]]);
  });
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
    const x = columnX(layer);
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
  const baseLanesByLayer = new Map<number, number[]>();
  for (const [layer, layerBoxes] of boxesByLayer) {
    baseLanesByLayer.set(layer, columnGapCenters(layerBoxes));
  }
  const channelUses = new Map<number, ChannelUse[]>();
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
      baseLanesByLayer,
      channelUses,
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
