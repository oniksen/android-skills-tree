import { getLevelByDirectionAndSlug, levels } from "@/data";
import { notFound } from "next/navigation";
import TreeClient from "@/features/tree/components/TreeClient";

export function generateStaticParams() {
  return levels.map((level) => ({
    track: level.directionId ?? "android",
    level: level.slug,
  }));
}

export default async function LevelPage({
  params,
}: {
  params: Promise<{ track: string; level: string }>;
}) {
  const { track, level } = await params;
  const currentLevel = getLevelByDirectionAndSlug(track, level);
  if (!currentLevel) return notFound();

  return <TreeClient directionId={track} slug={level} />;
}
