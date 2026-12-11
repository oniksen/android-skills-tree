"use client";

import Link from "next/link";
import ProgressBar, { type ProgressTone } from "@/shared/ui/ProgressBar";

export interface GradeSummary {
  id: string;
  name: string;
  completed: number;
  total: number;
  percent: number;
  isCurrent: boolean;
  isLocked: boolean;
}

interface GradeSummaryCardProps {
  grades: GradeSummary[];
  assessedSkills: number;
  totalSkills: number;
  completedProjects: number;
  totalProjects: number;
}

function toneFor(grade: GradeSummary): ProgressTone {
  if (grade.isLocked) return "muted";
  if (grade.isCurrent) return "coral";
  return "amber";
}

export default function GradeSummaryCard({
  grades,
  assessedSkills,
  totalSkills,
  completedProjects,
  totalProjects,
}: GradeSummaryCardProps) {
  return (
    <div className="group relative card-surface h-full overflow-hidden rounded-lg p-5 transition-colors duration-200 hover:border-blue-500/40">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/40 to-transparent" />

      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Сводка по дереву
        </h2>
        <span className="font-mono text-[11px] text-slate-500">
          {assessedSkills}/{totalSkills} навыков · {completedProjects}/{totalProjects} проектов
        </span>
      </div>

      <div className="mt-4 space-y-3 font-mono text-xs">
        {grades.map((grade) => {
          const label = (
            <span className="flex items-baseline justify-between gap-3">
              <span className={grade.isCurrent ? "text-blue-600" : "text-slate-400"}>
                {grade.name}
                {grade.isCurrent && " (текущий)"}
                {grade.isLocked && " 🔒"}
              </span>
              <span className="whitespace-nowrap text-slate-300">
                {grade.completed}/{grade.total} · {grade.percent}%
              </span>
            </span>
          );

          return (
            <div key={grade.id}>
              {grade.isLocked ? (
                label
              ) : (
                <Link
                  href={`/tree/android/${grade.id}`}
                  className="block transition-opacity hover:opacity-80"
                >
                  {label}
                </Link>
              )}
              <div className="mt-1">
                <ProgressBar
                  current={grade.completed}
                  max={grade.total}
                  tone={toneFor(grade)}
                  showLabel={false}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
