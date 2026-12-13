import { notFound, redirect } from "next/navigation";
import { getLevelBySlug } from "@/data";

const LEGACY_LEVEL: Record<string, string> = {
  "strong-middle": "middle",
};

const SEGMENT_MAP: Record<string, string> = {
  category: "module",
  skill: "topic",
  module: "module",
  topic: "topic",
};

/**
 * Backward-compatible deep links: `/tree/<grade>/category/<id>` and
 * `/tree/<grade>/skill/<id>` move under `/tree/android/<grade>/...`.
 */
export default async function LegacyTreeRedirect({
  params,
}: {
  params: Promise<{ track: string; level: string; legacy?: string[] }>;
}) {
  const { track, level, legacy = [] } = await params;
  const segment = SEGMENT_MAP[level];
  if (!segment) return notFound();

  const gradeSlug = LEGACY_LEVEL[track] ?? track;
  const currentLevel = getLevelBySlug(gradeSlug);
  if (!currentLevel) return notFound();

  redirect(`/tree/android/${currentLevel.slug}/${segment}/${legacy.join("/")}`);
}
