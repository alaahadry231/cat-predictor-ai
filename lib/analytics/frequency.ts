import type { ItemSlug } from "@/config/items";
import { GAME_ITEMS } from "@/config/items";
import type { ItemFrequency } from "./types";
import { safeRatio, type RoundLike } from "./helpers";

/**
 * حساب التكرار لكل عنصر في مجموعة جولات
 */
export function calculateFrequency(rounds: RoundLike[]): ItemFrequency[] {
  const total = rounds.length;

  const counts = new Map<ItemSlug, number>();
  GAME_ITEMS.forEach((item) => counts.set(item.slug, 0));

  for (const round of rounds) {
    const current = counts.get(round.itemSlug) ?? 0;
    counts.set(round.itemSlug, current + 1);
  }

  return GAME_ITEMS.map((item) => {
    const count = counts.get(item.slug) ?? 0;
    return {
      slug: item.slug,
      count,
      percentage: safeRatio(count, total) * 100,
    };
  });
}

/**
 * مقارنة التكرار بين فترتين (recent vs overall)
 */
export interface FrequencyComparison {
  slug: ItemSlug;
  overallCount: number;
  recentCount: number;
  overallPercentage: number;
  recentPercentage: number;
  /** الفرق في النسبة المئوية (recent - overall) */
  deltaPercentage: number;
}

export function compareFrequencies(
  rounds: RoundLike[],
  recentWindow: number
): FrequencyComparison[] {
  const overall = calculateFrequency(rounds);
  const recent = calculateFrequency(rounds.slice(-recentWindow));

  return GAME_ITEMS.map((item, i) => {
    const o = overall[i];
    const r = recent[i];
    return {
      slug: item.slug,
      overallCount: o.count,
      recentCount: r.count,
      overallPercentage: o.percentage,
      recentPercentage: r.percentage,
      deltaPercentage: r.percentage - o.percentage,
    };
  });
}