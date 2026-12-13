import fs from "node:fs";
import path from "node:path";
import { tracks } from "@/data/tracks";
import { getLevelsByDirection } from "@/data/levels";
import { getModuleById, getModulesByLevelId } from "@/data/modules";
import { getQuestionsByTopicId } from "@/data/questions";
import { getTopicsByModuleId } from "@/data/topics";
import type { CourseCatalogRepository } from "@/ports/course-catalog-repository";
import type { QuestionRepository } from "@/ports/question-repository";
import type { StudyMaterialRepository } from "@/ports/study-material-repository";
import type { StudyDocument } from "@/features/study/model/parse-study-document";

/**
 * Web adapter over the static catalog (`src/data`) and the precompiled
 * study blocks (`content/study-blocks`). Server-side only (reads files).
 */
export const dataCatalogRepository = {
  getTracks() {
    return tracks;
  },
  getLevels(trackId: string) {
    return getLevelsByDirection(trackId);
  },
  getModules(levelId: string) {
    return getModulesByLevelId(levelId);
  },
  getTopics(moduleId: string) {
    return getTopicsByModuleId(moduleId);
  },
  getByTopic(topicId: string) {
    return getQuestionsByTopicId(topicId);
  },
  getModuleMaterial(moduleId: string): StudyDocument | null {
    const mod = getModuleById(moduleId);
    if (!mod?.materialId) return null;
    try {
      const file = path.join(
        process.cwd(),
        "content",
        "study-blocks",
        `${mod.materialId}.json`,
      );
      return JSON.parse(fs.readFileSync(file, "utf8")) as StudyDocument;
    } catch {
      return null;
    }
  },
} satisfies CourseCatalogRepository & QuestionRepository & StudyMaterialRepository;

export type DataCatalogRepository = typeof dataCatalogRepository;
