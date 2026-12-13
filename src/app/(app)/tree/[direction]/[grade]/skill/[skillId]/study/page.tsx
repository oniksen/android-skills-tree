import { notFound, redirect } from "next/navigation";
import { getTopicStudyPageData } from "@/features/study/model/study-page-data";

export default async function StudyMaterialRoute({
  params,
}: {
  params: Promise<{ direction: string; grade: string; skillId: string }>;
}) {
  const { direction, grade, skillId } = await params;
  const data = await getTopicStudyPageData(direction, grade, skillId);
  if (!data) return notFound();

  const hash = data.anchor ? `#${data.anchor}` : "";
  redirect(`/tree/${direction}/${grade}/category/${data.moduleId}/study${hash}`);
}
