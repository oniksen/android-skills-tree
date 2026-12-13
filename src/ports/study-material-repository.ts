import type { StudyDocument } from "@/features/study/model/parse-study-document";

export interface StudyMaterialRepository {
  getModuleMaterial(moduleId: string): StudyDocument | null;
}
