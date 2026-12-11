export type QuizGrade = "junior" | "middle" | "senior";

export interface QuizQuestion {
  id: string;
  skillId: string;
  grade: QuizGrade;
  topic: string;
  question: string;
  rubric: string;
  priority?: number;
  source?: "manual" | "study" | "curriculum";
}
