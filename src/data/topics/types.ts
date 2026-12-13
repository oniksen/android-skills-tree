export type Difficulty = "easy" | "medium" | "hard";

export interface Topic {
  id: string;
  moduleId: string;
  title: string;
  description: string;
  lessons: string[];
  difficulty: Difficulty;
  order: number;
  requiredForLevelUp: boolean;
}
