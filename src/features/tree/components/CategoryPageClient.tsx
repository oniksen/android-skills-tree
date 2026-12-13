"use client";

import Link from "next/link";
import { BookOpen } from "lucide-react";
import { getCategoryById, getSkillsByCategoryId, getSkillsByLevelId } from "@/data";
import { getLevelByDirectionAndSlug, getLevelsByDirection, levelDirectionId } from "@/data/levels";
import { useAssessments, useUserProgress } from "@/hooks";
import { calcCategoryScore, isSkillComplete } from "@/core/domain/scoring";
import { getCategoryMaxScore } from "@/core/domain/weights";
import ProgressBar from "@/shared/ui/ProgressBar";
import { CategorySkeleton } from "@/shared/ui/skeletons";
import CategorySkillBlock from "./CategorySkillBlock";

interface CategoryPageClientProps {
  directionId: string;
  slug: string;
  categoryId: string;
}

export default function CategoryPageClient({
  directionId,
  slug,
  categoryId,
}: CategoryPageClientProps) {
  const { progress, loading: progressLoading } = useUserProgress();
  const { assessmentMap, loading: assessmentsLoading } = useAssessments();

  const category = getCategoryById(categoryId);
  if (!category) return null;

  if (progressLoading || assessmentsLoading) {
    return <CategorySkeleton />;
  }

  const skills = getSkillsByCategoryId(categoryId);
  const level = getLevelByDirectionAndSlug(directionId, slug);
  const directionLevels = getLevelsByDirection(directionId);
  const isAndroid = level ? levelDirectionId(level) === "android" : true;

  let unlockedIndex = 0;
  if (isAndroid) {
    unlockedIndex = directionLevels.findIndex(
      (item) => item.id === (progress?.currentLevelId ?? directionLevels[0]?.id),
    );
  } else {
    for (let index = 1; index < directionLevels.length; index += 1) {
      const previous = directionLevels[index - 1];
      const previousDone = getSkillsByLevelId(previous.id).every(
        (skill) =>
          !skill.requiredForLevelUp ||
          isSkillComplete(skill.id, assessmentMap[skill.id]?.subtopics),
      );
      if (!previousDone) break;
      unlockedIndex = index;
    }
  }

  const viewingLevelIndex = directionLevels.findIndex((item) => item.id === level?.id);
  const isFuture = !!progress && viewingLevelIndex > unlockedIndex;
  const isPast = !!progress && viewingLevelIndex < unlockedIndex;
  const disabled = isFuture;
  const readonly = !progress || isPast;

  const score = calcCategoryScore(categoryId, assessmentMap);
  const maxScore = getCategoryMaxScore(categoryId);
  const completed = skills.filter((skill) =>
    isSkillComplete(skill.id, assessmentMap[skill.id]?.subtopics),
  ).length;

  const baseSkills = skills.filter((skill) => skill.requiredForLevelUp);
  const extraSkills = skills.filter((skill) => !skill.requiredForLevelUp);

  return (
    <div className="w-full space-y-4">
      <header className="glass-panel relative overflow-hidden p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
          {level?.name}
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
          {category.name}
        </h1>

        {category.materialId && (
          <Link
            href={`/tree/${directionId}/${slug}/module/${categoryId}/study`}
            className="mt-2 inline-flex items-center gap-1.5 font-mono text-xs text-blue-600 transition-colors hover:text-blue-500"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden />
            Учебный материал
          </Link>
        )}

        <div className="mt-3 flex items-center justify-between gap-3 font-mono text-sm">
          <span className="text-slate-500">
            {completed}/{skills.length} тем
          </span>
          <span className="flex items-center gap-2 text-slate-300">
            {score}/{maxScore} XP
          </span>
        </div>
        <div className="mt-1.5">
          <ProgressBar current={score} max={maxScore} tone="coral" showLabel={false} />
        </div>
      </header>

      {baseSkills.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-mono text-sm font-semibold text-slate-300">
            <span className="text-slate-600">##</span> Базовые темы
            <span className="ml-2 rounded border border-blue-500/40 bg-blue-500/10 px-1.5 py-0.5 text-[11px] text-blue-500">
              обязательные
            </span>
          </h2>
          <div className="grid gap-3 xl:grid-cols-2">
            {baseSkills.map((skill) => (
              <CategorySkillBlock
                key={skill.id}
                directionId={directionId}
                slug={slug}
                skill={skill}
                readonly={readonly}
                disabled={disabled}
              />
            ))}
          </div>
        </section>
      )}

      {extraSkills.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-mono text-sm font-semibold text-slate-300">
            <span className="text-slate-600">##</span> Дополнительно
            <span className="ml-2 rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-[11px] text-amber-500">
              plus
            </span>
          </h2>
          <div className="grid gap-3 xl:grid-cols-2">
            {extraSkills.map((skill) => (
              <CategorySkillBlock
                key={skill.id}
                directionId={directionId}
                slug={slug}
                skill={skill}
                readonly={readonly}
                disabled={disabled}
              />
            ))}
          </div>
        </section>
      )}

      {skills.length === 0 && (
        <p className="text-sm text-slate-500">В этом модуле пока нет тем.</p>
      )}
    </div>
  );
}
