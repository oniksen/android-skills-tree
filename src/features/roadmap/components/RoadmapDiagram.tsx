"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { RefObject } from "react";
import type {
  RoadmapGraph,
  RoadmapGraphEdge,
  RoadmapGraphNode,
} from "@/core/domain/roadmap-graph";
import type { RoadmapLinkKind } from "@/data/roadmap-links";
import {
  LINE_H,
  PADDING,
  buildRoadmapLayout,
  routeToPath,
} from "@/core/domain/roadmap-layout";
import { skillDetailHref } from "@/lib/viewport";

const STATUS_RECT_CLASS: Record<RoadmapGraphNode["status"], string> = {
  done: "fill-emerald-500/15 stroke-emerald-400/60",
  "in-progress": "fill-blue-500/15 stroke-blue-500/60",
  remaining: "fill-slate-800/40 stroke-slate-600",
};

const LEGEND: { label: string; swatch: string }[] = [
  { label: "Пройдено", swatch: "border-emerald-400/60 bg-emerald-500/15" },
  { label: "В изучении", swatch: "border-blue-500/60 bg-blue-500/15" },
  { label: "Осталось закрыть", swatch: "border-slate-600 bg-slate-800/40" },
  { label: "Дополнительный", swatch: "border-dashed border-slate-600 bg-transparent" },
];

const EDGE_STYLE: Record<RoadmapLinkKind, { line: string; marker: string }> = {
  prerequisite: { line: "stroke-slate-400", marker: "fill-slate-400" },
  progression: { line: "stroke-cyan-500/70", marker: "fill-cyan-500/70" },
  recommended_before: { line: "stroke-slate-500", marker: "fill-slate-500" },
  related_to: { line: "stroke-purple-400/70", marker: "fill-purple-400/70" },
};

const EDGE_KINDS = Object.keys(EDGE_STYLE) as RoadmapLinkKind[];

export function edgeKey(edge: { from: string; to: string; kind: RoadmapLinkKind }): string {
  return `${edge.kind}:${edge.from}->${edge.to}`;
}

/** 1 for the hovered edge (or none hovered), a dimmed value for the rest. */
export function edgeOpacity(activeKey: string | null, key: string): number {
  return activeKey === null || activeKey === key ? 1 : 0.15;
}

export interface EdgeViewState {
  visible: boolean;
  active: boolean;
  opacity: number;
}

export function edgeViewState(
  edge: { from: string; to: string; kind: RoadmapLinkKind },
  options: {
    activeKey: string | null;
    hoveredNode: string | null;
    strictOnly: boolean;
  },
): EdgeViewState {
  const key = edgeKey(edge);
  const active = options.activeKey === key;
  const opacity = edgeOpacity(options.activeKey, key);

  if (options.strictOnly && !isStrict(edge.kind)) {
    return { visible: false, active, opacity };
  }

  const relatedVisible =
    options.hoveredNode === edge.from ||
    options.hoveredNode === edge.to ||
    active;
  if (edge.kind === "related_to" && !relatedVisible) {
    return { visible: false, active, opacity };
  }

  return { visible: true, active, opacity };
}

function isStrict(kind: RoadmapLinkKind): boolean {
  return kind === "prerequisite" || kind === "progression";
}

export default function RoadmapDiagram({
  graph,
  strictOnly = false,
  scrollRef,
}: {
  graph: RoadmapGraph;
  strictOnly?: boolean;
  scrollRef?: RefObject<HTMLDivElement | null>;
}) {
  const router = useRouter();
  const [hoveredNodeState, setHoveredNodeState] = useState<{
    graph: RoadmapGraph;
    skillId: string;
  } | null>(null);
  const [hoveredEdgeState, setHoveredEdgeState] = useState<{
    graph: RoadmapGraph;
    edge: RoadmapGraphEdge;
  } | null>(null);
  const hideNodeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Hover re-renders this component; the graph itself does not change.
  const layout = useMemo(() => buildRoadmapLayout(graph), [graph]);

  if (graph.nodes.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-slate-500">
        Нет навыков для построения диаграммы.
      </p>
    );
  }

  // Hover state is tied to the graph it was captured on, so a filter change
  // invalidates it without a reset effect.
  const hoveredNode =
    hoveredNodeState?.graph === graph ? hoveredNodeState.skillId : null;
  const hoveredEdge =
    hoveredEdgeState?.graph === graph ? hoveredEdgeState.edge : null;

  const openSkill = (node: RoadmapGraphNode) => {
    router.push(skillDetailHref(node.directionId, node.grade, node.skillId));
  };

  const { boxes, width, height } = layout;
  const activeEdgeKey = hoveredEdge ? edgeKey(hoveredEdge) : null;
  const nameById = new Map(
    graph.nodes.map((node) => [node.skillId, node.name] as const),
  );
  const routeByPair = new Map(
    layout.routes.map((route) => [`${route.from}->${route.to}`, route] as const),
  );

  const cancelNodeHide = () => {
    if (hideNodeTimer.current !== null) {
      clearTimeout(hideNodeTimer.current);
      hideNodeTimer.current = null;
    }
  };

  const enterNode = (skillId: string) => {
    cancelNodeHide();
    setHoveredNodeState({ graph, skillId });
  };

  // related_to edges disappear with the node; a short grace period lets the
  // pointer travel from the node onto its edge before it is unmounted.
  const leaveNode = () => {
    cancelNodeHide();
    hideNodeTimer.current = setTimeout(() => {
      hideNodeTimer.current = null;
      setHoveredNodeState(null);
    }, 160);
  };

  const enterEdge = (edge: RoadmapGraphEdge) => {
    cancelNodeHide();
    setHoveredNodeState(null);
    setHoveredEdgeState({ graph, edge });
  };

  return (
    <div className="space-y-3">
      <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
        {LEGEND.map((item) => (
          <li key={item.label} className="inline-flex items-center gap-1.5">
            <span className={`h-3 w-5 rounded-sm border ${item.swatch}`} aria-hidden />
            {item.label}
          </li>
        ))}
      </ul>
      <p className="text-xs text-slate-500">
        Сплошная стрелка — строгая зависимость, пунктир — рекомендация. Наведите
        на стрелку, чтобы подсветить связь и приглушить остальные; related_to
        показывается при наведении на тему.
      </p>

      <div
        ref={scrollRef}
        id="roadmap-diagram-scroll"
        style={{
          marginLeft: "calc(-1 * var(--roadmap-bleed-left, 0px))",
          paddingLeft: "var(--roadmap-bleed-left, 0px)",
          marginRight: "calc(-1 * var(--roadmap-bleed-right, 0px))",
        }}
        className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="group"
          aria-label={`Диаграмма зависимостей навыков: ${graph.directionName}`}
          className="block max-w-none"
        >
          <defs>
            {EDGE_KINDS.map((kind) => (
              <marker
                key={kind}
                id={`roadmap-arrow-${kind}`}
                viewBox="0 0 10 10"
                refX="10"
                refY="5"
                markerWidth="8"
                markerHeight="8"
                orient="auto-start-reverse"
              >
                <path
                  d="M 0 0 L 10 5 L 0 10 z"
                  className={EDGE_STYLE[kind].marker}
                />
              </marker>
            ))}
          </defs>

          <text
            x={PADDING}
            y={PADDING + 12}
            className="fill-slate-300 text-sm font-semibold"
          >
            {graph.directionName}
            <tspan className="fill-slate-600"> · {graph.layers} layers</tspan>
          </text>

          {graph.edges.map((edge) => {
            const route = routeByPair.get(`${edge.from}->${edge.to}`);
            if (!route) return null;

            const view = edgeViewState(edge, {
              activeKey: activeEdgeKey,
              hoveredNode,
              strictOnly,
            });
            if (!view.visible) return null;

            const key = edgeKey(edge);
            const strict = isStrict(edge.kind);
            const d = routeToPath(route.points);
            const fromName = nameById.get(edge.from) ?? edge.from;
            const toName = nameById.get(edge.to) ?? edge.to;

            return (
              <g key={key} opacity={view.opacity}>
                <title>{`${fromName} → ${toName}`}</title>
                <path
                  d={d}
                  fill="none"
                  markerEnd={`url(#roadmap-arrow-${edge.kind})`}
                  strokeDasharray={strict ? undefined : "4 4"}
                  strokeWidth={view.active ? 2.5 : 1.5}
                  className={EDGE_STYLE[edge.kind].line}
                />
                <path
                  d={d}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={14}
                  pointerEvents="stroke"
                  data-edge-hit="true"
                  aria-hidden="true"
                  onMouseEnter={() => enterEdge(edge)}
                  onMouseLeave={() => setHoveredEdgeState(null)}
                />
              </g>
            );
          })}

          {graph.nodes.map((node) => {
            const box = boxes[node.skillId];
            if (!box) return null;
            const { x, y, w, h, lines } = box;
            const label = `${node.name}, ${node.completionPercent}%${
              node.requiredForLevelUp ? "" : ", дополнительный навык"
            }`;
            const connected =
              hoveredEdge !== null &&
              (hoveredEdge.from === node.skillId || hoveredEdge.to === node.skillId);
            return (
              <g
                key={node.skillId}
                role="link"
                tabIndex={0}
                aria-label={label}
                onClick={() => openSkill(node)}
                onMouseEnter={() => enterNode(node.skillId)}
                onMouseLeave={() => leaveNode()}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openSkill(node);
                  }
                }}
                className="cursor-pointer [&:focus-visible>rect]:stroke-2"
              >
                <title>{node.name}</title>
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  rx={10}
                  strokeWidth={connected ? 2.5 : 1.5}
                  strokeDasharray={node.requiredForLevelUp ? undefined : "5 4"}
                  className={STATUS_RECT_CLASS[node.status]}
                />
                <text x={x + 14} y={y + 22} className="fill-white text-sm">
                  {lines.map((line, index) => (
                    <tspan key={index} x={x + 14} dy={index === 0 ? 0 : LINE_H}>
                      {line}
                    </tspan>
                  ))}
                </text>
                <text x={x + 14} y={y + h - 12} className="fill-slate-500 text-xs">
                  {node.completionPercent}%
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
