import { notFound } from "next/navigation";
import { getModuleStudyPageData } from "@/features/study/model/study-page-data";
import StudyMaterialContent from "@/features/study/components/StudyMaterialContent";
import StudyMaterialMissing from "@/features/study/components/StudyMaterialMissing";
import StudyMaterialPage from "@/features/study/components/StudyMaterialPage";

export default async function CategoryStudyMaterialRoute({
  params,
}: {
  params: Promise<{ direction: string; grade: string; categoryId: string }>;
}) {
  const { direction, grade, categoryId } = await params;
  const data = await getModuleStudyPageData(direction, grade, categoryId);
  if (!data) return notFound();

  if (data.kind === "missing") {
    return <StudyMaterialMissing moduleTitle={data.moduleTitle} topics={data.topics} />;
  }

  return (
    <StudyMaterialPage>
      <StudyMaterialContent content={data.material.content} grade={data.material.grade} />
    </StudyMaterialPage>
  );
}
