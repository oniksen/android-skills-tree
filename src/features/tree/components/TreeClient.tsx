"use client";

import { AnimatePresence, motion } from "motion/react";
import { useUserProgress, useAssessments } from "@/hooks";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { getLevelsByDirection, getLevelByDirectionAndSlug, levelDirectionId } from "@/data/levels";
import { getCategoriesByLevelId } from "@/data/categories";
import { getSkillsByCategoryId } from "@/data/skills";
import LevelHero from "@/features/tree/components/LevelHero";
import TreeToolbar from "@/features/tree/components/TreeToolbar";
import CategorySummaryCard from "@/features/tree/components/CategorySummaryCard";
import LevelGate from "@/features/tree/components/LevelGate";
import { TreeSkeleton } from "@/shared/ui/skeletons";
import {
  calcCategoryScore,
  calcLevelCompletionPercent,
  calcLevelScore,
  isSkillComplete,
} from "@/core/domain/scoring";
import { getCategoryMaxScore, getRequiredSkillsScore } from "@/core/domain/weights";
import { categoryHref } from "@/lib/viewport";

const LEVEL_ACCENT: Record<string, string> = {
  junior: "text-green-400",
  middle: "text-blue-400",
  senior: "text-amber-400",
};

interface TreeClientProps {
  directionId: string;
  slug: string;
}

export default function TreeClient({ directionId, slug }: TreeClientProps) {
  const { progress, loading: progressLoading } = useUserProgress();
  const { assessmentMap, loading: assessmentsLoading } = useAssessments();
  const { uid, loading: authLoading } = useFirebaseAuth();
  const isAuthenticated = !authLoading && Boolean(uid);

  const directionLevels = getLevelsByDirection(directionId);
  const currentLevel = getLevelByDirectionAndSlug(directionId, slug);
  if (!currentLevel) return null;

  const levelCategories = getCategoriesByLevelId(currentLevel.id).map(
    (cat) => ({
      ...cat,
      skills: getSkillsByCategoryId(cat.id),
    }),
  );

  const accent = LEVEL_ACCENT[currentLevel.slug] || "text-blue-400";
  const levelIndex = directionLevels.findIndex((l) => l.id === currentLevel.id);
  const levelMaxScore = levelCategories.reduce(
    (sum, category) => sum + getCategoryMaxScore(category.id),
    0,
  );

  const categoryCards = levelCategories.map((category) => {
    const maxScore = getCategoryMaxScore(category.id);
    const score = calcCategoryScore(category.id, assessmentMap);
    const skillsDone = category.skills.filter((skill) =>
      isSkillComplete(skill.id, assessmentMap[skill.id]?.subtopics),
    ).length;

    return {
      ...category,
      maxScore,
      score,
      skillsDone,
      requiredSkills: category.skills.filter((skill) => skill.requiredForLevelUp).length,
      optionalSkills: category.skills.filter((skill) => !skill.requiredForLevelUp).length,
      isComplete: maxScore > 0 && score >= maxScore,
    };
  });

  const categoriesDone = categoryCards.filter(
    (category) => category.isComplete,
  ).length;

  const hero = (
    <LevelHero
      level={currentLevel}
      accent={accent}
      levelNumber={levelIndex + 1}
      totalLevels={directionLevels.length}
      score={calcLevelScore(currentLevel.id, assessmentMap)}
      maxScore={levelMaxScore}
      requiredScore={getRequiredSkillsScore(currentLevel.id)}
      categoriesDone={categoriesDone}
      categoriesTotal={levelCategories.length}
      subtopicPercent={calcLevelCompletionPercent(currentLevel.id, assessmentMap)}
      directionName={directionId}
    />
  );

  const grid = (muted: boolean) => (
    <div className="tree-grid auto-rows-fr">
      {categoryCards.map((category) => (
        <CategorySummaryCard
          key={category.id}
          href={categoryHref(directionId, slug, category.id)}
          name={category.name}
          score={category.score}
          maxScore={category.maxScore}
          skillsDone={category.skillsDone}
          skillsTotal={category.skills.length}
          requiredSkills={category.requiredSkills}
          optionalSkills={category.optionalSkills}
          isComplete={category.isComplete}
          muted={muted}
        />
      ))}
    </div>
  );

  const isAndroid = levelDirectionId(currentLevel) === "android";

  const androidCurrentIndex = (() => {
    const currentId = progress?.currentLevelId ?? directionLevels[0]?.id;
    return directionLevels.findIndex((level) => level.id === currentId);
  })();

  const derivedUnlockedIndex = (() => {
    let maxUnlocked = 0;
    for (let index = 1; index < directionLevels.length; index += 1) {
      const previous = directionLevels[index - 1];
      const previousSkills = levelCategoriesFor(previous.id);
      const previousDone = previousSkills
        .filter((skill) => skill.requiredForLevelUp)
        .every((skill) =>
          isSkillComplete(skill.id, assessmentMap[skill.id]?.subtopics),
        );
      if (!previousDone) break;
      maxUnlocked = index;
    }
    return maxUnlocked;
  })();

  if (progressLoading || assessmentsLoading) {
    return <TreeSkeleton />;
  }

  if (!progress) {
    return (
      <div className="space-y-6">
        {hero}
        <TreeToolbar
          levels={directionLevels}
          directionId={directionId}
          isAuthenticated={isAuthenticated}
        />
        <AnimatePresence mode="wait">
          <motion.div
            key={`${directionId}/${slug}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            {grid(false)}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  const unlockedIndex = isAndroid ? androidCurrentIndex : derivedUnlockedIndex;
  const isCurrentOrPast = levelIndex <= unlockedIndex;
  const isCompleted =
    isAndroid ? levelIndex < androidCurrentIndex : levelIndex < unlockedIndex;

  return (
    <div className="space-y-6">
      {hero}

      <TreeToolbar
        levels={directionLevels}
        directionId={directionId}
        isAuthenticated={isAuthenticated}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={`${directionId}/${slug}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-6"
        >
          {!isCurrentOrPast && (
            <LevelGate
              isUnlocked={false}
              isCompleted={false}
              levelName={currentLevel.name}
            />
          )}
          {isCompleted && (
            <LevelGate
              isUnlocked={false}
              isCompleted={true}
              levelName={currentLevel.name}
            />
          )}
          {grid(!isCurrentOrPast)}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function levelCategoriesFor(levelId: string) {
  return getCategoriesByLevelId(levelId).flatMap((category) =>
    getSkillsByCategoryId(category.id),
  );
}
