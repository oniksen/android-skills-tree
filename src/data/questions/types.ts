import type { Difficulty } from "../topics/types";

export type QuestionType =
  | "concept"
  | "comparison"
  | "code_analysis"
  | "implementation"
  | "debugging"
  | "design"
  | "tradeoff"
  | "scenario"
  | "system_design"
  | "practical"
  | "experience";

export interface Question {
  id: string;
  curriculumNodeId: string;
  trackId: string;
  level: string;
  moduleId: string;
  topicId: string;
  topic: string;
  question: string;
  answer: string;
  rubric: string;
  type: QuestionType;
  tags: string[];
  depth: number;
  difficulty: Difficulty;
  priority: number;
  source: "curriculum";
  schemaVersion: 1;
}
