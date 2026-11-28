import type { AssessmentData } from "@/types";

export interface ContinueLearningSkill {
  id: string;
  name: string;
  categoryId: string;
  subtopics: string[];
  sortOrder: number;
  requiredForLevelUp: boolean;
}

export interface ContinueLearningTarget {
  skillId: string;
  name: string;
  categoryName: string;
  percent: number;
  subtopicsDone: number;
  subtopicsTotal: number;
}

/**
 * The skill a user should continue with on the dashboard: a partially finished
 * skill (most recently updated first), otherwise the first required skill of
 * the current grade. Completed skills are never suggested again.
 *
 * Skills and category names are injected so the domain layer stays independent
 * of the static data modules.
 */
export function getContinueLearningTarget({
  skills,
  categoryNames,
  assessmentMap,
}: {
  skills: ContinueLearningSkill[];
  categoryNames: Record<string, string>;
  assessmentMap: Record<string, AssessmentData>;
}): ContinueLearningTarget | null {
  const candidates = skills
    .map((skill) => {
      const assessment = assessmentMap[skill.id];
      const subtopics = assessment?.subtopics;
      const subtopicsDone = skill.subtopics.filter(
        (subtopic) => subtopics?.[subtopic] === true,
      ).length;
      const isComplete =
        skill.subtopics.length > 0 && subtopicsDone === skill.subtopics.length;
      if (isComplete) return null;

      return {
        skill,
        subtopicsDone,
        subtopicsTotal: skill.subtopics.length,
        updatedAt: assessment?.updatedAt?.getTime() ?? 0,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => {
      const aStarted = a.subtopicsDone > 0 ? 1 : 0;
      const bStarted = b.subtopicsDone > 0 ? 1 : 0;
      if (aStarted !== bStarted) return bStarted - aStarted;
      if (aStarted && a.updatedAt !== b.updatedAt) {
        return b.updatedAt - a.updatedAt;
      }
      const aRequired = a.skill.requiredForLevelUp ? 1 : 0;
      const bRequired = b.skill.requiredForLevelUp ? 1 : 0;
      if (aRequired !== bRequired) return bRequired - aRequired;
      return a.skill.sortOrder - b.skill.sortOrder;
    })[0];

  if (!candidates) return null;

  const { skill, subtopicsDone, subtopicsTotal } = candidates;
  return {
    skillId: skill.id,
    name: skill.name,
    categoryName: categoryNames[skill.categoryId] ?? "",
    percent:
      subtopicsTotal > 0
        ? Math.round((subtopicsDone / subtopicsTotal) * 100)
        : 0,
    subtopicsDone,
    subtopicsTotal,
  };
}
