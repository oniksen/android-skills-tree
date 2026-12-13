import type { Level, Module, Topic, Track } from "@/core/domain/course/types";

export interface CourseCatalogRepository {
  getTracks(): Track[];
  getLevels(trackId: string): Level[];
  getModules(levelId: string): Module[];
  getTopics(moduleId: string): Topic[];
}
