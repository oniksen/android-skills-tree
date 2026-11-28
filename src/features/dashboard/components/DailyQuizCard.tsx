"use client";

import Link from "next/link";
import ProgressBar from "@/shared/ui/ProgressBar";

interface DailyQuizCardProps {
  todayCount: number;
  maxDailyQuestions: number;
  groqConfigured: boolean;
}

export default function DailyQuizCard({
  todayCount,
  maxDailyQuestions,
  groqConfigured,
}: DailyQuizCardProps) {
  const percent =
    maxDailyQuestions > 0
      ? Math.min(Math.round((todayCount / maxDailyQuestions) * 100), 100)
      : 0;

  return (
    <div className="group relative card-surface h-full overflow-hidden rounded-lg p-5 transition-colors duration-200 hover:border-amber-500/40">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />

      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Тренировка сегодня · AI Quiz
        </h2>
        {groqConfigured ? (
          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-500">
            Groq активен
          </span>
        ) : (
          <span className="rounded-full bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-500">
            Groq не настроен
          </span>
        )}
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-3">
        <span className="font-mono text-xs text-slate-400">Отвечено вопросов</span>
        <span className="font-mono text-lg font-semibold text-white">
          {todayCount} / {maxDailyQuestions}
        </span>
      </div>
      <p className="mt-1 font-mono text-[11px] text-slate-500">
        {percent}% дневного лимита
      </p>
      <div className="mt-1.5">
        <ProgressBar
          current={todayCount}
          max={maxDailyQuestions}
          tone="amber"
          showLabel={false}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
        {groqConfigured ? (
          <span className="font-mono text-[11px] text-slate-500">
            лимит меняется в /profile
          </span>
        ) : (
          <Link href="/profile" className="font-mono text-[11px] text-amber-500 hover:underline">
            Настройки
          </Link>
        )}
        <Link
          href="/quiz"
          className="rounded-md border border-blue-500/40 bg-blue-500/10 px-3 py-1.5 font-mono text-xs text-blue-600 transition-colors hover:bg-blue-500/20"
        >
          Тренироваться →
        </Link>
      </div>
    </div>
  );
}
