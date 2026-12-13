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

function normalizeHeadingTitle(raw: string): string {
  return raw
    .replace(/\{#([^}]+)\}\s*$/, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/^(?:\d+ )*\d+\s+/, "") // strip section numbering like "1 1 " from "1.1. …"
    .trim();
}

function headingMatchScore(lessonNorm: string, subNorm: string): number {
  if (!lessonNorm || !subNorm) return 0;
  if (lessonNorm === subNorm) return 1000;
  if (subNorm.startsWith(lessonNorm) || lessonNorm.startsWith(subNorm)) return 800;
  const lessonTokens = new Set(lessonNorm.split(" "));
  const subTokens = new Set(subNorm.split(" "));
  const isSubset = (a: Set<string>, b: Set<string>) => [...a].every((t) => b.has(t));
  if (isSubset(lessonTokens, subTokens) || isSubset(subTokens, lessonTokens)) return 700;
  const overlap = [...lessonTokens].filter((t) => subTokens.has(t)).length;
  return Math.round((overlap / lessonTokens.size) * 100);
}

/**
 * Anchor of a single lesson (topic subtopic) inside its topic section, or
 * undefined when the lesson cannot be matched to a subsection. Matching is
 * by subsection title first — a lesson list does not always mirror the
 * subsection list 1:1 (e.g. a subsection split) — then positionally, but
 * only when the counts are equal so links never point at the wrong lesson.
 */
export function resolveLessonAnchor(
  materialId: string,
  topicOrder: number,
  lessonName: string,
  lessonIndex: number,
  lessonCount: number,
): string | undefined {
  const subsections = topicSection(materialId, topicOrder)?.subsections ?? [];
  const anchored = subsections.filter((s) => s.anchor);
  if (anchored.length === 0) return undefined;

  const lessonNorm = normalizeHeadingTitle(lessonName);
  let best: { anchor: string; score: number; distance: number } | undefined;
  anchored.forEach((sub, i) => {
    const score = headingMatchScore(lessonNorm, normalizeHeadingTitle(sub.title));
    const distance = Math.abs(i - lessonIndex);
    if (!best || score > best.score || (score === best.score && distance < best.distance)) {
      best = { anchor: sub.anchor, score, distance };
    }
  });
  if (best && best.score >= 700) return best.anchor;

  if (lessonCount === anchored.length) return anchored[lessonIndex]?.anchor;
  if (best && best.score >= 50) return best.anchor;
  return undefined;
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

/**
 * Direct link from a lesson row to its subsection in the module material.
 * Falls back to the topic section anchor when the lesson has no subsection
 * of its own; null when the module has no material at all.
 */
export function lessonStudyHref(params: {
  trackId: string;
  levelSlug: string;
  moduleId: string;
  materialId?: string;
  topicOrder: number;
  lessonName: string;
  lessonIndex: number;
  lessonCount: number;
}): string | null {
  if (!params.materialId) return null;
  const anchor =
    resolveLessonAnchor(
      params.materialId,
      params.topicOrder,
      params.lessonName,
      params.lessonIndex,
      params.lessonCount,
    ) ?? resolveTopicAnchor(params.materialId, params.topicOrder);
  const hash = anchor ? `#${anchor}` : "";
  return `/tree/${params.trackId}/${params.levelSlug}/module/${params.moduleId}/study${hash}`;
}
