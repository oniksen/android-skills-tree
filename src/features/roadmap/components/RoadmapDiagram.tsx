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

const EDGE_CLASS: Record<RoadmapLinkKind, string> = {
  prerequisite: "stroke-slate-400",
  progression: "stroke-cyan-500/70",
  recommended_before: "stroke-slate-500",
  related_to: "stroke-purple-400/70",
};

const EDGE_MARKER_FILL: Record<RoadmapLinkKind, string> = {
  prerequisite: "fill-slate-400",
  progression: "fill-cyan-500/70",
  recommended_before: "fill-slate-500",
  related_to: "fill-purple-400/70",
};

const EDGE_KINDS = Object.keys(EDGE_MARKER_FILL) as RoadmapLinkKind[];

export function edgeKey(edge: { from: string; to: string; kind: RoadmapLinkKind }): string {
  return `${edge.kind}:${edge.from}->${edge.to}`;
}

/** 1 for the hovered edge (or none hovered), a dimmed value for the rest. */
export function edgeOpacity(activeKey: string | null, key: string): number {
  return activeKey === null || activeKey === key ? 1 : 0.15;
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
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [hoveredEdge, setHoveredEdge] = useState<RoadmapGraphEdge | null>(null);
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
    setHoveredNode(skillId);
  };

  // related_to edges disappear with the node; a short grace period lets the
  // pointer travel from the node onto its edge before it is unmounted.
  const leaveNode = () => {
    cancelNodeHide();
    hideNodeTimer.current = setTimeout(() => {
      hideNodeTimer.current = null;
      setHoveredNode(null);
    }, 160);
  };

  const enterEdge = (edge: RoadmapGraphEdge) => {
    cancelNodeHide();
    setHoveredNode(null);
    setHoveredEdge(edge);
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
                  className={EDGE_MARKER_FILL[kind]}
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
            const strict = isStrict(edge.kind);
            if (strictOnly && !strict) return null;

            const key = edgeKey(edge);
            const active = activeEdgeKey === key;
            const relatedVisible =
              hoveredNode === edge.from ||
              hoveredNode === edge.to ||
              active;
            if (edge.kind === "related_to" && !relatedVisible) return null;

            const d = routeToPath(route.points);
            const fromName = nameById.get(edge.from) ?? edge.from;
            const toName = nameById.get(edge.to) ?? edge.to;

            return (
              <g key={key} opacity={edgeOpacity(activeEdgeKey, key)}>
                <title>{`${fromName} → ${toName}`}</title>
                <path
                  d={d}
                  fill="none"
                  markerEnd={`url(#roadmap-arrow-${edge.kind})`}
                  strokeDasharray={strict ? undefined : "4 4"}
                  strokeWidth={active ? 2.5 : 1.5}
                  className={EDGE_CLASS[edge.kind]}
                />
                <path
                  d={d}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={14}
                  pointerEvents="stroke"
                  data-edge-hit="true"
                  onMouseEnter={() => enterEdge(edge)}
                  onMouseLeave={() => setHoveredEdge(null)}
                  className="cursor-pointer"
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
