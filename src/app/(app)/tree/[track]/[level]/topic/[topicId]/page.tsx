import { notFound, redirect } from "next/navigation";
import {
  getLevelByDirectionAndSlug,
  getModulesByLevelId,
  getTopicById,
} from "@/data";
import { skillDetailHref } from "@/lib/viewport";

/**
 * Legacy topic URL: the topic lives inside its module page, so keep old
 * links and roadmap shortcuts working by redirecting to the matching block.
 */
export default async function TopicDetailPage({
  params,
}: {
  params: Promise<{ track: string; level: string; topicId: string }>;
}) {
  const { track, level, topicId } = await params;
  const currentLevel = getLevelByDirectionAndSlug(track, level);
  const topic = getTopicById(topicId);
  if (!currentLevel || !topic) return notFound();

  const belongsToLevel = getModulesByLevelId(currentLevel.id).some(
    (mod) => mod.id === topic.moduleId,
  );
  if (!belongsToLevel) return notFound();

  redirect(skillDetailHref(track, level, topicId));
}
