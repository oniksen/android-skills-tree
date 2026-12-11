"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { RefObject } from "react";
import type { RoadmapGraph, RoadmapGraphNode } from "@/core/domain/roadmap-graph";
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
  const [hovered, setHovered] = useState<string | null>(null);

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

  const layout = buildRoadmapLayout(graph);
  const { boxes, width, height } = layout;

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
        Сплошная стрелка — строгая зависимость, пунктир — рекомендация. Связи
        related_to подсвечиваются по наведению.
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
            <marker
              id="roadmap-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-slate-500" />
            </marker>
            <marker
              id="roadmap-arrow-soft"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-purple-400/70" />
            </marker>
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
            const route = layout.routes.find(
              (item) => item.from === edge.from && item.to === edge.to,
            );
            if (!route) return null;
            const strict = isStrict(edge.kind);
            if (strictOnly && !strict) return null;
            if (edge.kind === "related_to" && hovered !== edge.from && hovered !== edge.to) {
              return null;
            }
            return (
              <path
                key={`${edge.from}->${edge.to}`}
                d={routeToPath(route.points)}
                fill="none"
                markerEnd={
                  edge.kind === "related_to"
                    ? "url(#roadmap-arrow-soft)"
                    : "url(#roadmap-arrow)"
                }
                strokeDasharray={strict ? undefined : "4 4"}
                className={EDGE_CLASS[edge.kind]}
              />
            );
          })}

          {graph.nodes.map((node) => {
            const box = boxes[node.skillId];
            if (!box) return null;
            const { x, y, w, h, lines } = box;
            const label = `${node.name}, ${node.completionPercent}%${
              node.requiredForLevelUp ? "" : ", дополнительный навык"
            }`;
            return (
              <g
                key={node.skillId}
                role="link"
                tabIndex={0}
                aria-label={label}
                onClick={() => openSkill(node)}
                onMouseEnter={() => setHovered(node.skillId)}
                onMouseLeave={() => setHovered(null)}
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
                  strokeWidth={1.5}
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
