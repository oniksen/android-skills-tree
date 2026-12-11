import { notFound } from "next/navigation";
import {
  getCategoriesByLevelId,
  getCategoryById,
  getLevelByDirectionAndSlug,
} from "@/data";

export default async function CategoryStudyMaterialRoute({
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
    <div className="term-panel rounded-lg p-8 text-center">
      <div className="mb-3 font-mono text-sm font-semibold text-amber-500">
        [ MATERIAL ]
      </div>
      <h1 className="mb-2 text-lg font-semibold text-white">
        {category.name}
      </h1>
      <p className="text-sm text-slate-400">
        Учебный материал обновляется. Вопросы для интервью доступны на странице
        темы.
      </p>
    </div>
  );
}
