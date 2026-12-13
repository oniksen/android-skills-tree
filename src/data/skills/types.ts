/** @deprecated Use `../topics/types` (Topic) instead. */
export type { Difficulty } from "../topics/types";
import type { Difficulty } from "../topics/types";

/** @deprecated Use Topic (moduleId/title/lessons/order). */
export interface Skill {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  subtopics: string[];
  difficulty: Difficulty;
  sortOrder: number;
  requiredForLevelUp: boolean;
}
