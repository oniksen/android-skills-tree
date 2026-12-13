import { notFound, redirect } from "next/navigation";
import { getTopicStudyPageData } from "@/features/study/model/study-page-data";

export default async function TopicStudyMaterialRoute({
  params,
}: {
  params: Promise<{ track: string; level: string; topicId: string }>;
}) {
  const { track, level, topicId } = await params;
  const data = await getTopicStudyPageData(track, level, topicId);
  if (!data) return notFound();

  const hash = data.anchor ? `#${data.anchor}` : "";
  redirect(`/tree/${track}/${level}/module/${data.moduleId}/study${hash}`);
}
