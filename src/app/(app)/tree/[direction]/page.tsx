import { notFound, redirect } from "next/navigation";
import { directions, getLevelBySlug, getLevelsByDirection } from "@/data";

export function generateStaticParams() {
  return directions.map((direction) => ({ direction: direction.id }));
}

/**
 * Direction entry point and backward-compatible grade redirect.
 *
 * `/tree/<grade>` (legacy) redirects to `/tree/android/<grade>`;
 * `/tree/<direction>` opens the first grade of that direction.
 */
export default async function DirectionPage({
  params,
}: {
  params: Promise<{ direction: string }>;
}) {
  const { direction } = await params;

  if (direction === "strong-middle") {
    redirect("/tree/android/middle");
  }

  const legacyLevel = getLevelBySlug(direction);
  if (legacyLevel) {
    redirect(`/tree/android/${legacyLevel.slug}`);
  }

  const levels = getLevelsByDirection(direction);
  if (levels.length === 0) return notFound();

  redirect(`/tree/${direction}/${levels[0].slug}`);
}
