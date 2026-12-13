/**
 * Structural course types for the pure core. Field-for-field mirrors of the
 * web catalog (`src/data`); the web adapter proves compatibility with
 * `satisfies`, so drift is a compile error. No imports from data/React/Firebase.
 */

export interface Track {
  id: string;
  name: string;
  description: string;
}

export interface Level {
  id: string;
  slug: string;
  levelOrder: number;
  directionId?: string;
}

export interface Module {
  id: string;
  levelId: string;
  title: string;
  order: number;
  materialId?: string;
}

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

export interface CourseQuestion {
  id: string;
  trackId: string;
  level: string;
  topicId: string;
}
