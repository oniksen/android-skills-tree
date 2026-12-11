import { getSkillById } from "@/data";

export function categoryHref(
  directionId: string,
  levelSlug: string,
  categoryId: string,
): string {
  return `/tree/${directionId}/${levelSlug}/category/${categoryId}`;
}

/**
 * Canonical address of a skill: the block inside its category page. The old
 * `/tree/<grade>/skill/<id>` route redirects here.
 */
export function skillDetailHref(
  directionId: string,
  levelSlug: string,
  skillId: string,
): string {
  const categoryId = getSkillById(skillId)?.categoryId;

  return categoryId
    ? `${categoryHref(directionId, levelSlug, categoryId)}#skill-${skillId}`
    : `/tree/${directionId}/${levelSlug}`;
}

export function treeSkillHref(directionId: string, levelSlug: string): string {
  return `/tree/${directionId}/${levelSlug}`;
}
