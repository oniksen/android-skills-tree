import { getLevelByDirectionAndSlug } from "@/data/levels";
import { getModuleById } from "@/data/modules";
import { getTopicById, getTopicsByModuleId } from "@/data/topics";
import { fetchStudyMaterial } from "../study-material";
import type { StudyMaterialContent } from "../study-material";
import { resolveTopicAnchor } from "@/shared/lib/topic-anchor";

export type StudyPageData =
  | { kind: "material"; material: StudyMaterialContent; anchor?: string }
  | {
      kind: "missing";
      moduleTitle: string;
      topics: { id: string; title: string }[];
    };

export async function getModuleStudyPageData(
  trackId: string,
  levelSlug: string,
  moduleId: string,
): Promise<StudyPageData | null> {
  const level = getLevelByDirectionAndSlug(trackId, levelSlug);
  const mod = getModuleById(moduleId);
  if (!level || !mod || mod.levelId !== level.id) return null;

  const topics = getTopicsByModuleId(mod.id).map((t) => ({ id: t.id, title: t.title }));
  if (!mod.materialId) {
    return { kind: "missing", moduleTitle: mod.title, topics };
  }
  const material = await fetchStudyMaterial(mod.materialId);
  if (!material) {
    return { kind: "missing", moduleTitle: mod.title, topics };
  }
  return { kind: "material", material };
}

export async function getTopicStudyPageData(
  trackId: string,
  levelSlug: string,
  topicId: string,
): Promise<{ moduleId: string; anchor?: string } | null> {
  const level = getLevelByDirectionAndSlug(trackId, levelSlug);
  const topic = getTopicById(topicId);
  if (!level || !topic) return null;
  const mod = getModuleById(topic.moduleId);
  if (!mod || mod.levelId !== level.id) return null;

  const anchor = mod.materialId
    ? resolveTopicAnchor(mod.materialId, topic.order)
    : undefined;
  return { moduleId: mod.id, anchor };
}
