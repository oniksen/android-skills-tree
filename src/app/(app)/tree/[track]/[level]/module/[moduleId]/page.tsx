import { notFound } from "next/navigation";
import {
  getLevelByDirectionAndSlug,
  getModuleById,
  getModulesByLevelId,
} from "@/data";
import { CategoryPageClient } from "@/features/tree";

export default async function ModulePage({
  params,
}: {
  params: Promise<{ track: string; level: string; moduleId: string }>;
}) {
  const { track, level, moduleId } = await params;
  const currentLevel = getLevelByDirectionAndSlug(track, level);
  const mod = getModuleById(moduleId);
  if (!currentLevel || !mod) return notFound();

  const belongsToLevel = getModulesByLevelId(currentLevel.id).some(
    (item) => item.id === moduleId,
  );
  if (!belongsToLevel) return notFound();

  return (
    <CategoryPageClient directionId={track} slug={level} categoryId={moduleId} />
  );
}
