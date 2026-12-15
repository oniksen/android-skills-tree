"use client";

import Link from "next/link";
import { getModuleById } from "@/data";
import type { Skill } from "@/data";
import { lessonStudyHref, topicStudyHref } from "@/shared/lib/topic-anchor";
import { BookOpen } from "lucide-react";
import { useSkillDetail } from "@/hooks/useSkillDetail";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import CelebrationModal from "@/shared/ui/CelebrationModal";
import SkillDetailContent from "./SkillDetailContent";
import TopicInterviewQuestions from "./TopicInterviewQuestions";

interface CategorySkillBlockProps {
  directionId: string;
  slug: string;
  skill: Skill;
  readonly: boolean;
  disabled: boolean;
}

/**
 * One topic on the category page. Everything — description, subtopics and
 * progress — is visible immediately; there is no modal or extra click.
 */
export default function CategorySkillBlock({
  directionId,
  slug,
  skill,
  readonly,
  disabled,
}: CategorySkillBlockProps) {
  const {
    subtopicState,
    subtopicPercent,
    award,
    toggle,
    levelUp,
    clearLevelUp,
  } = useSkillDetail(skill.id);
  const { uid, loading: authLoading } = useFirebaseAuth();

  const materialId = getModuleById(skill.categoryId)?.materialId;
  const materialHref = topicStudyHref({
    trackId: directionId,
    levelSlug: slug,
    moduleId: skill.categoryId,
    materialId,
    topicOrder: skill.sortOrder,
  });
  const lessonHref = (lessonName: string, lessonIndex: number) =>
    lessonStudyHref({
      trackId: directionId,
      levelSlug: slug,
      moduleId: skill.categoryId,
      materialId,
      topicOrder: skill.sortOrder,
      lessonName,
      lessonIndex,
      lessonCount: skill.subtopics.length,
    });

  return (
    <>
      <section
        id={`skill-${skill.id}`}
        className="card-surface relative scroll-mt-24 overflow-hidden rounded-lg p-5"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/40 to-transparent" />
        <SkillDetailContent
          skillId={skill.id}
          name={skill.name}
          description={skill.description}
          subtopics={skill.subtopics}
          subtopicState={subtopicState}
          subtopicPercent={subtopicPercent}
          required={skill.requiredForLevelUp}
          readonly={readonly}
          disabled={disabled}
          award={award}
          onToggleSubtopic={toggle}
          lessonHref={lessonHref}
          showCategory={false}
        />
        {materialHref && (
          <Link
            href={materialHref}
            className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-blue-600 transition-colors hover:text-blue-500"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden />
            Учебный материал
          </Link>
        )}
        {!authLoading && uid && (
          <div className="mt-4">
            <TopicInterviewQuestions topicId={skill.id} />
          </div>
        )}
      </section>

      {levelUp && (
        <CelebrationModal
          open
          levelName={levelUp.toLevel}
          onClose={clearLevelUp}
        />
      )}
    </>
  );
}
