import { STUDY_MATERIAL_SECTIONS } from "./study-sections.generated";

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

/**
 * UI link from a topic card to its module material. Returns null when the
 * module has no material; when the topic has no section in the material the
 * link points to the material start (no dangling anchor).
 */
export function topicStudyHref(params: {
  trackId: string;
  levelSlug: string;
  moduleId: string;
  materialId?: string;
  topicOrder: number;
}): string | null {
  if (!params.materialId) return null;
  const anchor = resolveTopicAnchor(params.materialId, params.topicOrder);
  const hash = anchor ? `#${anchor}` : "";
  return `/tree/${params.trackId}/${params.levelSlug}/module/${params.moduleId}/study${hash}`;
}
