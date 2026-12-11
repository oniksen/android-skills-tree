import { notFound } from "next/navigation";
import {
  getCategoriesByLevelId,
  getCategoryById,
  getLevelByDirectionAndSlug,
} from "@/data";
import { CategoryPageClient } from "@/features/tree";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ direction: string; grade: string; categoryId: string }>;
}) {
  const { direction, grade, categoryId } = await params;
  const level = getLevelByDirectionAndSlug(direction, grade);
  const category = getCategoryById(categoryId);
  if (!level || !category) return notFound();

  const belongsToLevel = getCategoriesByLevelId(level.id).some(
    (item) => item.id === categoryId,
  );
  if (!belongsToLevel) return notFound();

  return (
    <CategoryPageClient
      directionId={direction}
      slug={grade}
      categoryId={categoryId}
    />
  );
}
