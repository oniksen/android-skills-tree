import {
  ACHIEVEMENT_TIERS,
  ACHIEVEMENT_TIER_ICONS,
} from "@/core/domain/achievement-tiers";

export function detectNewAchievementIds(
  prev: ReadonlySet<string> | null,
  next: ReadonlySet<string>,
): string[] {
  if (!prev) return [];
  const added: string[] = [];
  for (const id of next) {
    if (!prev.has(id)) added.push(id);
  }
  return added;
}

/** Achievement types that gained tiers as progress grows. */
const TIERED_ACHIEVEMENT_TYPES = new Set([
  "category_perfect",
  "level_master",
  "path_complete",
  "grade_base_complete",
  "theme_master",
  "track_complete",
]);

export function isTieredAchievementType(type: string): boolean {
  return TIERED_ACHIEVEMENT_TYPES.has(type);
}

export interface AchievementChange {
  id: string;
  tier: string | null;
  kind: "new" | "tier-up";
}

function tierIndex(tier: string | null): number {
  if (!tier) return -1;
  return ACHIEVEMENT_TIERS.findIndex((item) => item.name === tier);
}

/**
 * New achievements and tier upgrades of existing ones. A tier can only move
 * forward; dropping back (or a reset achievement) must not fire a celebration.
 */
export function detectAchievementChanges(
  prev: ReadonlyMap<string, string | null> | null,
  next: ReadonlyMap<string, string | null>,
): AchievementChange[] {
  if (!prev) return [];

  const changes: AchievementChange[] = [];
  for (const [id, tier] of next) {
    if (!prev.has(id)) {
      changes.push({ id, tier, kind: "new" });
      continue;
    }
    const previousTier = prev.get(id) ?? null;
    if (tierIndex(tier) > tierIndex(previousTier)) {
      changes.push({ id, tier, kind: "tier-up" });
    }
  }
  return changes;
}

export function getConfettiCount(tier: string | null): number {
  if (!tier) return 48;
  const index = ACHIEVEMENT_TIERS.findIndex((item) => item.name === tier);
  if (index < 0) return 48;
  return Math.min(48 + (index + 1) * 24, 432);
}

export function getTierIcon(tier: string | null, fallback: string): string {
  if (tier && ACHIEVEMENT_TIER_ICONS[tier]) {
    return ACHIEVEMENT_TIER_ICONS[tier];
  }
  return fallback;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
