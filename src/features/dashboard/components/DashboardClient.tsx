"use client";

import { motion } from "motion/react";
import {
  useUserProgress,
  useAssessments,
  useProjectProgress,
  useAchievements,
  useStreak,
  useUserSettings,
} from "@/hooks";
import { levels } from "@/data/levels";
import { projects } from "@/data/projects";
import { categories, getCategoriesByLevelId } from "@/data/categories";
import { getSkillsByLevelId, skills } from "@/data/skills";
import { getAchievementCatalog } from "@/data/achievements";
import LevelProgressCard from "@/features/dashboard/components/LevelProgressCard";
import ContinueLearningCard from "@/features/dashboard/components/ContinueLearningCard";
import GradeSummaryCard, {
  type GradeSummary,
} from "@/features/dashboard/components/GradeSummaryCard";
import DailyQuizCard from "@/features/dashboard/components/DailyQuizCard";
import AchievementsShowcase from "@/features/dashboard/components/AchievementsShowcase";
import LevelRequirementsCard from "@/features/dashboard/components/LevelRequirementsCard";
import PageHero from "@/shared/ui/PageHero";
import ProgressBar from "@/shared/ui/ProgressBar";
import { DashboardSkeleton } from "@/shared/ui/skeletons";
import {
  getLevelMaxScore,
  getRequiredSkillsScore,
} from "@/core/domain/weights";
import {
  calcCategoryCompletionPercent,
  calcLevelScore,
  calcLevelCompletionPercent,
  isSkillComplete,
} from "@/core/domain/scoring";
import { getContinueLearningTarget } from "@/core/domain/dashboard-focus";
import {
  getLevelUpRequirements,
  getNextLevel,
} from "@/core/domain/level-requirements";
import { skillDetailHref, skillStudyHref } from "@/lib/viewport";

const levelColors: Record<string, string> = {
  junior: "text-green-400",
  middle: "text-blue-400",
  "strong-middle": "text-purple-400",
  senior: "text-amber-400",
};

const EASE = [0.22, 1, 0.36, 1] as const;

export default function DashboardClient() {
  const { progress, loading: progressLoading } = useUserProgress();
  const { assessmentMap, loading: assessmentsLoading } = useAssessments();
  const { projectMap, loading: projectsLoading } = useProjectProgress();
  const { achievements, loading: achievementsLoading } = useAchievements();
  const { longestStreak, loading: streakLoading } = useStreak();
  const {
    settings,
    loading: settingsLoading,
    getTodayCount,
  } = useUserSettings();

  if (
    progressLoading ||
    assessmentsLoading ||
    projectsLoading ||
    achievementsLoading ||
    streakLoading ||
    settingsLoading
  ) {
    return <DashboardSkeleton />;
  }

  const currentLevelId = progress?.currentLevelId || levels[0].id;
  const currentLevel = levels.find((l) => l.id === currentLevelId) || levels[0];
  const currentLevelIndex = levels.findIndex((l) => l.id === currentLevel.id);
  const nextLevel = getNextLevel(currentLevel.id);
  const isMaxLevel = !nextLevel;

  const levelScore = calcLevelScore(currentLevel.id, assessmentMap);
  const requiredScore = getRequiredSkillsScore(currentLevel.id);
  const levelMaxScore = getLevelMaxScore(currentLevel.id);

  const levelCategories = getCategoriesByLevelId(currentLevel.id);
  const categoriesDone = levelCategories.filter(
    (category) => calcCategoryCompletionPercent(category.id, assessmentMap) === 100,
  ).length;

  const requiredSkills = getSkillsByLevelId(currentLevel.id).filter(
    (skill) => skill.requiredForLevelUp,
  );
  const requiredSkillsDone = requiredSkills.filter((skill) =>
    isSkillComplete(skill.id, assessmentMap[skill.id]?.subtopics),
  ).length;

  const continueTarget = getContinueLearningTarget({
    skills: getSkillsByLevelId(currentLevel.id),
    categoryNames: Object.fromEntries(
      categories.map((category) => [category.id, category.name]),
    ),
    assessmentMap,
  });

  const gradeSummaries: GradeSummary[] = levels.map((level, index) => {
    const levelSkills = getSkillsByLevelId(level.id);
    return {
      id: level.slug,
      name: level.name,
      completed: levelSkills.filter((skill) =>
        isSkillComplete(skill.id, assessmentMap[skill.id]?.subtopics),
      ).length,
      total: levelSkills.length,
      percent: calcLevelCompletionPercent(level.id, assessmentMap),
      isCurrent: index === currentLevelIndex,
      isLocked: index > currentLevelIndex,
    };
  });

  const completedProjects = Object.values(projectMap).filter(Boolean).length;
  const requirements = getLevelUpRequirements({
    currentLevelId: currentLevel.id,
    nextLevel,
    assessmentMap,
    projectMap,
  });

  const catalog = getAchievementCatalog();
  const earnedIds = catalog
    .filter((def) => achievements.some((achievement) => def.matches(achievement)))
    .map((def) => def.id);
  const todayCount = getTodayCount();
  const maxDailyQuestions = settings?.maxDailyQuestions ?? 5;
  const groqConfigured = Boolean(settings?.groqApiKey);

  const finalGradePercent = Math.round(
    (skills.filter((skill) =>
      isSkillComplete(skill.id, assessmentMap[skill.id]?.subtopics),
    ).length /
      Math.max(skills.length, 1)) *
      100,
  );

  const cardVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: EASE },
    },
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
      >
        <PageHero
          title="Дашборд"
          description={`Ваш прогресс и следующий шаг${nextLevel ? ` на пути к ${nextLevel.name}` : " в финальном грейде"}.`}
        />
      </motion.div>

      <motion.div
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
        className="grid gap-4 md:grid-cols-2 xl:grid-cols-12"
      >
        <motion.div variants={cardVariants} className="h-full xl:col-span-4">
          <LevelProgressCard
            levelName={currentLevel.name}
            levelNumber={currentLevelIndex + 1}
            totalLevels={levels.length}
            score={levelScore}
            requiredScore={requiredScore}
            maxScore={levelMaxScore}
            categoriesDone={categoriesDone}
            categoriesTotal={levelCategories.length}
            requiredSkillsDone={requiredSkillsDone}
            requiredSkillsTotal={requiredSkills.length}
            subtopicPercent={calcLevelCompletionPercent(
              currentLevel.id,
              assessmentMap,
            )}
            totalScore={progress?.totalScore ?? 0}
            levelColor={levelColors[currentLevel.slug] || "text-blue-400"}
            isMaxLevel={isMaxLevel}
          />
        </motion.div>

        <motion.div variants={cardVariants} className="h-full xl:col-span-4">
          <ContinueLearningCard
            target={continueTarget}
            href={
              continueTarget
                ? skillDetailHref(currentLevel.slug, continueTarget.skillId)
                : undefined
            }
            studyHref={
              continueTarget
                ? skillStudyHref(currentLevel.slug, continueTarget.skillId)
                : undefined
            }
          />
        </motion.div>

        <motion.div variants={cardVariants} className="h-full xl:col-span-4">
          <AchievementsShowcase
            compact
            catalog={catalog}
            earnedIds={earnedIds}
            achievements={achievements}
            assessmentMap={assessmentMap}
            longestStreak={longestStreak}
            projectMap={projectMap}
          />
        </motion.div>
      </motion.div>

      <motion.div
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.08, delayChildren: 0.08 } } }}
        className="grid gap-4 md:grid-cols-2 xl:grid-cols-12"
      >
        <motion.div variants={cardVariants} className="h-full xl:col-span-4">
          {nextLevel ? (
            <LevelRequirementsCard
              requirements={requirements}
              nextLevelName={nextLevel.name}
            />
          ) : (
            <div className="card-surface h-full rounded-lg p-5">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Финальный грейд
              </h2>
              <p className="mt-3 font-mono text-sm text-slate-400">
                Закройте все навыки Senior на 100%, чтобы завершить путь.
              </p>
              <div className="mt-4">
                <ProgressBar current={finalGradePercent} max={100} tone="green" showLabel />
              </div>
            </div>
          )}
        </motion.div>

        <motion.div variants={cardVariants} className="h-full xl:col-span-4">
          <GradeSummaryCard
            grades={gradeSummaries}
            assessedSkills={Object.keys(assessmentMap).length}
            totalSkills={skills.length}
            completedProjects={completedProjects}
            totalProjects={projects.length}
          />
        </motion.div>

        <motion.div variants={cardVariants} className="h-full xl:col-span-4">
          <DailyQuizCard
            todayCount={todayCount}
            maxDailyQuestions={maxDailyQuestions}
            groqConfigured={groqConfigured}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
