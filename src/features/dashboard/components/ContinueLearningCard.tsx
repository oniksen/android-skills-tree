"use client";

import Link from "next/link";
import type { ContinueLearningTarget } from "@/core/domain/dashboard-focus";
import ProgressBar from "@/shared/ui/ProgressBar";

interface ContinueLearningCardProps {
  target: ContinueLearningTarget | null;
  href?: string;
  studyHref?: string;
}

export default function ContinueLearningCard({
  target,
  href,
  studyHref,
}: ContinueLearningCardProps) {
  return (
    <div className="group relative card-surface h-full overflow-hidden rounded-lg p-5 transition-colors duration-200 hover:border-blue-500/40">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/40 to-transparent" />

      {target ? (
        <>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Продолжить обучение
          </h2>
          <p className="mt-3 truncate font-mono text-base font-semibold text-white">
            {target.name}
          </p>
          <p className="mt-1 font-mono text-xs text-slate-500">
            {target.categoryName}
          </p>
          <div className="mt-3 font-mono text-xs text-slate-400">
            <span className="text-slate-500">Подтемы:</span>{" "}
            {target.subtopicsDone}/{target.subtopicsTotal} · {target.percent}%
          </div>
          <div className="mt-1.5">
            <ProgressBar
              current={target.subtopicsDone}
              max={target.subtopicsTotal}
              showLabel={false}
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {href && (
              <Link
                href={href}
                className="rounded-md border border-blue-500/40 bg-blue-500/10 px-3 py-1.5 font-mono text-xs text-blue-600 transition-colors hover:bg-blue-500/20"
              >
                Открыть навык →
              </Link>
            )}
            {studyHref && (
              <Link
                href={studyHref}
                className="font-mono text-xs text-slate-400 transition-colors hover:text-blue-500"
              >
                Конспект
              </Link>
            )}
          </div>
        </>
      ) : (
        <>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Продолжить обучение
          </h2>
          <p className="mt-4 font-mono text-sm text-emerald-400">
            Все навыки грейда пройдены
          </p>
        </>
      )}
    </div>
  );
}
