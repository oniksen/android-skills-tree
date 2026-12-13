import { notFound, redirect } from "next/navigation";
import { directions, getLevelBySlug, getLevelsByDirection } from "@/data";

export function generateStaticParams() {
  return directions.map((direction) => ({ track: direction.id }));
}

/**
 * Track entry point and backward-compatible grade redirect.
 *
 * `/tree/<grade>` (legacy) redirects to `/tree/android/<grade>`;
 * `/tree/<track>` opens the first grade of that track.
 */
export default async function TrackPage({
  params,
}: {
  params: Promise<{ track: string }>;
}) {
  const { track } = await params;

  if (track === "strong-middle") {
    redirect("/tree/android/middle");
  }

  const legacyLevel = getLevelBySlug(track);
  if (legacyLevel) {
    redirect(`/tree/android/${legacyLevel.slug}`);
  }

  const levels = getLevelsByDirection(track);
  if (levels.length === 0) return notFound();

  redirect(`/tree/${track}/${levels[0].slug}`);
}
