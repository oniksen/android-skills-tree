"use client";

import { GradeXpBar } from "@/features/tree";

interface LevelProgressCardProps {
  levelName: string;
  levelNumber: number;
  totalLevels: number;
  score: number;
  requiredScore: number;
  maxScore: number;
  categoriesDone: number;
  categoriesTotal: number;
  requiredSkillsDone: number;
  requiredSkillsTotal: number;
  subtopicPercent: number;
  totalScore: number;
  levelColor: string;
  isMaxLevel: boolean;
}

export default function LevelProgressCard({
  levelName,
  levelNumber,
  totalLevels,
  score,
  requiredScore,
  maxScore,
  categoriesDone,
  categoriesTotal,
  requiredSkillsDone,
  requiredSkillsTotal,
  subtopicPercent,
  totalScore,
  levelColor,
  isMaxLevel,
}: LevelProgressCardProps) {
  return (
    <div className="group relative card-surface h-full overflow-hidden rounded-lg p-5 transition-colors duration-200 hover:border-blue-500/40">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/40 to-transparent" />

      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Прогресс грейда · {levelNumber} / {totalLevels}
        </h2>
        <span className="font-mono text-xs text-slate-500">
          всего: <strong className="font-semibold text-slate-300">{totalScore} XP</strong>
        </span>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-3">
        <p className={`text-2xl font-bold tracking-tight ${levelColor}`}>{levelName}</p>
        {!isMaxLevel && (
          <span className="whitespace-nowrap font-mono text-sm text-slate-300">
            {score} / {maxScore} XP грейда
          </span>
        )}
      </div>

      {isMaxLevel ? (
        <p className="mt-4 font-medium text-emerald-400">
          Максимальный уровень достигнут!
        </p>
      ) : (
        <>
          <div className="mt-4">
            <GradeXpBar score={score} required={requiredScore} max={maxScore} />
          </div>

          <dl className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/[0.06] pt-3 text-sm">
            <div className="flex items-baseline gap-2">
              <dt className="text-slate-500">Категории</dt>
              <dd className="font-mono text-slate-300">
                {categoriesDone}/{categoriesTotal}
              </dd>
            </div>
            <div className="flex items-baseline gap-2">
              <dt className="text-slate-500">Обязательные</dt>
              <dd className="font-mono text-slate-300">
                {requiredSkillsDone}/{requiredSkillsTotal}
              </dd>
            </div>
            <div className="flex items-baseline gap-2">
              <dt className="text-slate-500">Подтемы</dt>
              <dd className="font-mono text-slate-300">{subtopicPercent}%</dd>
            </div>
          </dl>
        </>
      )}
    </div>
  );
}
