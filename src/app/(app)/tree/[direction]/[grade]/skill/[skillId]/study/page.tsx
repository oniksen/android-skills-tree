import { notFound } from "next/navigation";
import {
  getCategoriesByLevelId,
  getLevelByDirectionAndSlug,
  getSkillById,
} from "@/data";

export default async function StudyMaterialRoute({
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

  return (
    <div className="term-panel rounded-lg p-8 text-center">
      <div className="mb-3 font-mono text-sm font-semibold text-amber-500">
        [ MATERIAL ]
      </div>
      <h1 className="mb-2 text-lg font-semibold text-white">{skill.name}</h1>
      <p className="text-sm text-slate-400">
        Учебный материал обновляется. Вопросы для интервью открываются на
        странице темы.
      </p>
    </div>
  );
}
