import { getLevelByDirectionAndSlug, levels } from "@/data";
import { notFound } from "next/navigation";
import TreeClient from "@/features/tree/components/TreeClient";

export function generateStaticParams() {
  return levels.map((level) => ({
    direction: level.directionId ?? "android",
    grade: level.slug,
  }));
}

export default async function LevelPage({
  params,
}: {
  params: Promise<{ direction: string; grade: string }>;
}) {
  const { direction, grade } = await params;
  const currentLevel = getLevelByDirectionAndSlug(direction, grade);
  if (!currentLevel) return notFound();

  return <TreeClient directionId={direction} slug={grade} />;
}
