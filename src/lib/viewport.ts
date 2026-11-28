import { getCategoryById, getSkillById } from "@/data";

export function categoryHref(slug: string, categoryId: string): string {
  return `/tree/${slug}/category/${categoryId}`;
}

/**
 * Canonical address of a skill: the block inside its category page. The old
 * `/tree/<slug>/skill/<id>` route redirects here.
 */
export function skillDetailHref(slug: string, skillId: string): string {
  const categoryId = getSkillById(skillId)?.categoryId;

  return categoryId
    ? `${categoryHref(slug, categoryId)}#skill-${skillId}`
    : `/tree/${slug}`;
}

/**
 * Deep link to the study-material section that covers the skill. The material
 * is bound to the category, so the skill only stores the section anchor.
 */
export function skillStudyHref(slug: string, skillId: string): string | undefined {
  const skill = getSkillById(skillId);
  if (!skill?.studyAnchor) return undefined;

  const materialId =
    skill.studyMaterial ?? getCategoryById(skill.categoryId)?.studyMaterial;
  if (!materialId) return undefined;

  return `/tree/${slug}/skill/${skillId}/study#${skill.studyAnchor}`;
}
