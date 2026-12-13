/** @deprecated Use `./curriculum-nodes` (CurriculumNode) instead. */
import {
  curriculumNodes,
  getCurriculumNodeById,
  getCurriculumNodesByTrackId,
} from "./curriculum-nodes";
import type { CurriculumNode } from "./curriculum-nodes";

/** @deprecated Use CurriculumNode (title/levelId/trackId/topicIds). */
export interface CurriculumTheme {
  id: string;
  name: string;
  grade: "junior" | "middle" | "senior";
  directionId: string;
  requiredForGradeProgression: boolean;
  depthMax: number;
  skillIds: string[];
}

function toTheme(n: CurriculumNode): CurriculumTheme {
  return {
    id: n.id,
    name: n.title,
    grade: n.levelId,
    directionId: n.trackId,
    requiredForGradeProgression: n.requiredForGradeProgression,
    depthMax: n.depthMax,
    skillIds: n.topicIds,
  };
}

/** @deprecated Use curriculumNodes. */
export const curriculumThemes: CurriculumTheme[] = curriculumNodes.map(toTheme);

/** @deprecated Use getCurriculumNodesByTrackId. */
export function getThemesByDirection(directionId: string): CurriculumTheme[] {
  return getCurriculumNodesByTrackId(directionId).map(toTheme);
}

/** @deprecated Use getCurriculumNodeById. */
export function getThemeById(id: string): CurriculumTheme | undefined {
  const n = getCurriculumNodeById(id);
  return n ? toTheme(n) : undefined;
}
