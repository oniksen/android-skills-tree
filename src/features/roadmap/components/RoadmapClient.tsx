"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowDown, ArrowUp, Check, type LucideIcon } from "lucide-react";
import { useUserProgress, useAssessments } from "@/hooks";
import { directions } from "@/data/directions";
import { levels, getLevelsByDirection } from "@/data/levels";
import GapList from "@/features/roadmap/components/GapList";
import RoadmapDiagram from "@/features/roadmap/components/RoadmapDiagram";
import RoadmapScrollbar from "@/features/roadmap/components/RoadmapScrollbar";
import PageHero from "@/shared/ui/PageHero";
import PageSummaryCard from "@/shared/ui/PageSummaryCard";
import { RoadmapSkeleton } from "@/shared/ui/skeletons";
import { calcSkillCompletionPercent } from "@/core/domain/scoring";
import { getSkillWeight } from "@/core/domain/weights";
import { sortRoadmapItems, type RoadmapSortKey } from "@/core/domain/roadmap-sort";
import { buildRoadmapGraph } from "@/core/domain/roadmap-graph";
import { ROADMAP_LINKS } from "@/data/roadmap-links";

const EASE = [0.22, 1, 0.36, 1] as const;

const SORT_OPTIONS: { key: RoadmapSortKey; label: string; icon: LucideIcon }[] = [
  { key: "xp-asc", label: "Опыт ↑", icon: ArrowUp },
  { key: "xp-desc", label: "Опыт ↓", icon: ArrowDown },
];

export default function RoadmapClient() {
  const { loading: progressLoading } = useUserProgress();
  const { assessmentMap, loading: assessmentsLoading } = useAssessments();
  const [sortKey, setSortKey] = useState<RoadmapSortKey>("xp-desc");
  const [hideCompleted, setHideCompleted] = useState(false);
  const [directionId, setDirectionId] = useState("android");
  const [gradeSlug, setGradeSlug] = useState<string>("all");
  const [strictOnly, setStrictOnly] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const bleedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (progressLoading || assessmentsLoading) return;
    const element = bleedRef.current;
    if (!element) return;

    const measure = () => {
      const rect = element.getBoundingClientRect();
      if (rect.width === 0) return;
      const viewportWidth = document.documentElement.clientWidth;
      element.style.setProperty(
        "--roadmap-bleed-left",
        `${Math.max(0, rect.left)}px`,
      );
      element.style.setProperty(
        "--roadmap-bleed-right",
        `${Math.max(0, viewportWidth - rect.right)}px`,
      );
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [progressLoading, assessmentsLoading]);

  if (progressLoading || assessmentsLoading) {
    return <RoadmapSkeleton />;
  }

  const directionLevels = getLevelsByDirection(directionId);
  const selectedLevel =
    gradeSlug === "all"
      ? undefined
      : directionLevels.find((level) => level.slug === gradeSlug);
  const direction = directions.find((item) => item.id === directionId);

  const graph = buildRoadmapGraph({
    directionId,
    levelId: selectedLevel?.id,
    assessmentMap,
    links: ROADMAP_LINKS,
  });

  const items = graph.nodes.map((node) => {
    const level = levels.find(
      (item) => item.slug === node.grade && (item.directionId ?? "android") === directionId,
    );
    return {
      skillId: node.skillId,
      skillName: node.name,
      categoryName: node.categoryName,
      levelName: level?.name ?? node.grade,
      directionId: node.directionId,
      grade: node.grade,
      completionPercent: node.completionPercent,
      currentScore: assessmentMap[node.skillId]?.score || 0,
      maxScore: getSkillWeight(node.skillId),
    };
  });

  const sortedItems = sortRoadmapItems(items, sortKey);
  const visibleItems = hideCompleted
    ? sortedItems.filter((item) => item.completionPercent < 100)
    : sortedItems;

  const emptyMessage =
    hideCompleted && items.length > 0 && visibleItems.length === 0
      ? "Все навыки выбранного среза пройдены"
      : "Нет навыков для выбранных фильтров";

  const completedSkills = graph.nodes.filter(
    (node) =>
      calcSkillCompletionPercent(
        node.skillId,
        assessmentMap[node.skillId]?.subtopics,
      ) === 100,
  ).length;
  const averagePercent =
    graph.nodes.length > 0
      ? Math.round(
          graph.nodes.reduce((sum, node) => sum + node.completionPercent, 0) /
            graph.nodes.length,
        )
      : 0;

  return (
    <div className="flex flex-col gap-6 pb-16">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
      >
        <PageHero
          title="Roadmap"
          description="Зависимости навыков выбранного направления и прогресс по ним."
          meta={
            <p className="inline-flex items-center gap-1.5 rounded-md border border-blue-500/40 bg-blue-500/10 px-3 py-1 font-mono text-sm font-medium text-blue-600">
              focus: {direction?.name ?? directionId}
              {selectedLevel ? ` · ${selectedLevel.name}` : ""}
            </p>
          }
          aside={
            <PageSummaryCard
              title="Прогресс среза"
              meta={direction?.name}
              value={`${completedSkills}/${graph.nodes.length}`}
              valueLabel="навыков"
              progress={{
                current: completedSkills,
                max: graph.nodes.length || 1,
              }}
              stats={[
                { label: "Средний прогресс", value: `${averagePercent}%` },
              ]}
            />
          }
        />
      </motion.div>

      <div className="space-y-3 border-b border-white/[0.06] pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wide text-slate-600">
            direction
          </span>
          {directions.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={directionId === item.id}
              onClick={() => {
                setDirectionId(item.id);
                setGradeSlug("all");
              }}
              className={`rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
                directionId === item.id
                  ? "border-cyan-400/50 bg-cyan-500/10 text-cyan-300"
                  : "border-white/[0.08] bg-white/[0.03] text-slate-500 hover:border-cyan-400/40 hover:text-cyan-300"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wide text-slate-600">
            grade
          </span>
          <button
            type="button"
            aria-pressed={gradeSlug === "all"}
            onClick={() => setGradeSlug("all")}
            className={`rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
              gradeSlug === "all"
                ? "border-blue-500/60 bg-blue-500/15 text-blue-500"
                : "border-white/[0.08] bg-white/[0.03] text-slate-500 hover:border-blue-500/40 hover:text-blue-500"
            }`}
          >
            все
          </button>
          {directionLevels.map((level) => (
            <button
              key={level.id}
              type="button"
              aria-pressed={gradeSlug === level.slug}
              onClick={() => setGradeSlug(level.slug)}
              className={`rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
                gradeSlug === level.slug
                  ? "border-blue-500/60 bg-blue-500/15 text-blue-500"
                  : "border-white/[0.08] bg-white/[0.03] text-slate-500 hover:border-blue-500/40 hover:text-blue-500"
              }`}
            >
              {level.name}
            </button>
          ))}
        </div>
      </div>

      <div className="xl:hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-white/[0.06] pb-4">
          {SORT_OPTIONS.map((option) => {
            const active = sortKey === option.key;
            const Icon = option.icon;
            return (
              <button
                key={option.key}
                type="button"
                onClick={() => setSortKey(option.key)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-sm transition-colors ${
                  active
                    ? "border-blue-500/60 bg-blue-500/15 text-blue-600"
                    : "border-white/[0.08] bg-white/[0.03] text-slate-400 hover:border-blue-500/40 hover:text-blue-500"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {option.label}
              </button>
            );
          })}
          <button
            type="button"
            role="checkbox"
            aria-checked={hideCompleted}
            onClick={() => setHideCompleted((v) => !v)}
            className="group inline-flex items-center gap-2 rounded-md px-1 py-1.5 font-mono text-sm text-slate-400 transition-colors hover:text-blue-500"
          >
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors duration-200 ${
                hideCompleted
                  ? "border-blue-600 bg-blue-600 text-[#faf9f5]"
                  : "border-slate-600 group-hover:border-slate-400"
              }`}
            >
              {hideCompleted && <Check className="h-3.5 w-3.5" strokeWidth={3.5} />}
            </span>
            Скрыть пройденные
          </button>
        </div>
      </div>

      <div className="hidden items-center gap-2 xl:flex">
        <button
          type="button"
          role="checkbox"
          aria-checked={strictOnly}
          onClick={() => setStrictOnly((v) => !v)}
          className="group inline-flex items-center gap-2 rounded-md px-1 py-1.5 font-mono text-sm text-slate-400 transition-colors hover:text-blue-500"
        >
          <span
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors duration-200 ${
              strictOnly
                ? "border-blue-600 bg-blue-600 text-[#faf9f5]"
                : "border-slate-600 group-hover:border-slate-400"
            }`}
          >
            {strictOnly && <Check className="h-3.5 w-3.5" strokeWidth={3.5} />}
          </span>
          Только строгие связи
        </button>
      </div>

      <div ref={bleedRef} className="hidden xl:block">
        <RoadmapDiagram
          graph={graph}
          strictOnly={strictOnly}
          scrollRef={scrollRef}
        />
      </div>

      <div className="xl:hidden">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
        >
          <GapList gaps={visibleItems} emptyMessage={emptyMessage} />
        </motion.div>
      </div>

      <RoadmapScrollbar scrollRef={scrollRef} />
    </div>
  );
}
