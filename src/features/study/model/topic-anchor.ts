import { STUDY_MATERIAL_SECTIONS } from "../study-material-sections.generated";

function topicSection(materialId: string, topicOrder: number) {
  const sections = STUDY_MATERIAL_SECTIONS[materialId];
  if (!sections) return undefined;
  return sections.filter((s) => !s.isService)[topicOrder - 1];
}

/** Anchor of the topic's section in its module material, or undefined. */
export function resolveTopicAnchor(materialId: string, topicOrder: number): string | undefined {
  return topicSection(materialId, topicOrder)?.anchor ?? undefined;
}

export function resolveTopicSectionTitle(materialId: string, topicOrder: number): string | undefined {
  return topicSection(materialId, topicOrder)?.title;
}
