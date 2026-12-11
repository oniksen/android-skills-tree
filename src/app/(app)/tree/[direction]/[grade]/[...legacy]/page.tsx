import { notFound, redirect } from "next/navigation";
import { getLevelBySlug } from "@/data";

const LEGACY_LEVEL: Record<string, string> = {
  "strong-middle": "middle",
};

/**
 * Backward-compatible deep links: `/tree/<grade>/category/<id>` and
 * `/tree/<grade>/skill/<id>` move under `/tree/android/<grade>/...`.
 */
export default async function LegacyTreeRedirect({
  params,
}: {
  params: Promise<{ direction: string; grade: string; legacy?: string[] }>;
}) {
  const { direction, grade, legacy = [] } = await params;
  if (grade !== "category" && grade !== "skill") return notFound();

  const gradeSlug = LEGACY_LEVEL[direction] ?? direction;
  const level = getLevelBySlug(gradeSlug);
  if (!level) return notFound();

  redirect(`/tree/android/${level.slug}/${grade}/${legacy.join("/")}`);
}
