import { notFound, redirect } from "next/navigation";
import {
  getCategoriesByLevelId,
  getLevelByDirectionAndSlug,
  getSkillById,
} from "@/data";
import { skillDetailHref } from "@/lib/viewport";

/**
 * Legacy skill URL: the topic lives inside its category page, so keep old
 * links and roadmap shortcuts working by redirecting to the matching block.
 */
export default async function SkillDetailPage({
  params,
}: {
  params: Promise<{ direction: string; grade: string; skillId: string }>;
}) {
  const { direction, grade, skillId } = await params;
  const level = getLevelByDirectionAndSlug(direction, grade);
  const skill = getSkillById(skillId);
  if (!level || !skill) return notFound();

  const belongsToLevel = getCategoriesByLevelId(level.id).some(
    (category) => category.id === skill.categoryId,
  );
  if (!belongsToLevel) return notFound();

  redirect(skillDetailHref(direction, grade, skillId));
}
