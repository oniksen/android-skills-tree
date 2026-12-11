import type { StudyInterviewTopic } from "./types";
import { juniorStudyInterviewQuestions } from "./junior";
import { middleStudyInterviewQuestions } from "./middle";
import { seniorStudyInterviewQuestions } from "./senior";

export type { StudyInterviewTopic, StudyInterviewQuestion } from "./types";

export const allStudyInterviewTopics: StudyInterviewTopic[] = [
  ...juniorStudyInterviewQuestions,
  ...middleStudyInterviewQuestions,
  ...seniorStudyInterviewQuestions,
];

export function getStudyInterviewTopicsBySkill(skillId: string): StudyInterviewTopic[] {
  return allStudyInterviewTopics.filter((topic) => topic.skillId === skillId);
}

export function getInterviewQuestionsForSkill(skillId: string) {
  return getStudyInterviewTopicsBySkill(skillId).flatMap((topic) => topic.questions);
}
