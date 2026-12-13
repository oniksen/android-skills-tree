import { juniorQuestions } from "./junior";
import { middleQuestions } from "./middle";
import { seniorQuestions } from "./senior";
import type { Question, QuestionType } from "./types";

export type { Question, QuestionType } from "./types";

export const questions: Question[] = [...juniorQuestions, ...middleQuestions, ...seniorQuestions];

export function getQuestionsByTopicId(topicId: string): Question[] {
  return questions.filter((q) => q.topicId === topicId);
}

export function getQuestionLevelCounts(
  topicId: string,
): Record<string, number> {
  const counts: Record<string, number> = { junior: 0, middle: 0, senior: 0 };
  for (const q of getQuestionsByTopicId(topicId)) {
    counts[q.level] = (counts[q.level] ?? 0) + 1;
  }
  return counts;
}

export function getTotalQuestions(topicId: string): number {
  return getQuestionsByTopicId(topicId).length;
}

export const QUESTION_TYPE_LABEL: Record<QuestionType, string> = {
  concept: "понятие",
  comparison: "сравнение",
  code_analysis: "анализ кода",
  implementation: "реализация",
  debugging: "отладка",
  design: "проектирование",
  tradeoff: "trade-off",
  scenario: "сценарий",
  system_design: "системный дизайн",
  practical: "практика",
  experience: "опыт",
};

export function getQuestionTypeLabel(type: QuestionType): string {
  return QUESTION_TYPE_LABEL[type] ?? type;
}
