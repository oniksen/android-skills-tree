"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { directions } from "@/data/directions";
import { getLevelByDirectionAndSlug, getLevelsByDirection } from "@/data/levels";

interface Level {
  slug: string;
  name: string;
  levelOrder: number;
}

const levelColors: Record<string, { text: string; shadow: string; border: string }> = {
  junior: {
    text: "text-green-400",
    shadow: "shadow-[0_0_18px_rgba(34,197,94,0.35)]",
    border: "border-green-400/40",
  },
  middle: {
    text: "text-blue-400",
    shadow: "shadow-[0_0_18px_rgba(59,130,246,0.35)]",
    border: "border-blue-500/40",
  },
  senior: {
    text: "text-amber-400",
    shadow: "shadow-[0_0_18px_rgba(245,158,11,0.35)]",
    border: "border-amber-500/40",
  },
};

export default function LevelTabs({
  levels,
  directionId,
}: {
  levels: Level[];
  directionId: string;
}) {
  const params = useParams();
  const currentSlug = (params?.grade as string) || levels[0]?.slug;

  return (
    <div className="min-w-0 space-y-1">
      <div className="flex items-center gap-1 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <span className="pr-1 font-mono text-[11px] uppercase tracking-wide text-slate-600">
          direction
        </span>
        {directions.map((direction) => {
          const isActive = direction.id === directionId;
          const target =
            getLevelByDirectionAndSlug(direction.id, currentSlug)?.slug ??
            getLevelsByDirection(direction.id)[0]?.slug ??
            "junior";
          return (
            <Link
              key={direction.id}
              href={`/tree/${direction.id}/${target}`}
              aria-current={isActive ? "page" : undefined}
              className={`relative shrink-0 rounded-md px-2.5 py-1 font-mono text-xs transition-colors ${
                isActive
                  ? "text-cyan-300"
                  : "text-slate-600 hover:text-slate-300"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="direction-tab"
                  className="absolute inset-0 rounded-md border border-cyan-400/40 bg-slate-900"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  initial={false}
                />
              )}
              <span className="relative">{direction.name}</span>
            </Link>
          );
        })}
      </div>

      <div className="flex gap-2 flex-nowrap overflow-x-auto nav-md:flex-wrap nav-md:overflow-x-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-2 min-h-[2.75rem] items-center">
        {[...levels]
          .sort((a, b) => a.levelOrder - b.levelOrder)
          .map((level) => {
            const isActive = currentSlug === level.slug;
            const color = levelColors[level.slug] || levelColors.junior;
            return (
              <Link
                key={level.slug}
                href={`/tree/${directionId}/${level.slug}`}
                className={`relative shrink-0 rounded-md px-3.5 py-2 font-mono text-sm font-medium transition-colors duration-150 ${
                  isActive ? color.text : "text-slate-500 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="level-tab"
                    className={`absolute inset-0 rounded-md border ${color.border} bg-slate-900`}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    initial={false}
                  />
                )}
                <span className="relative">[ {level.name} ]</span>
              </Link>
            );
          })}
      </div>
    </div>
  );
}
