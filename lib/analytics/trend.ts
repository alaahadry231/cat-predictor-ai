import type { ItemSlug } from "@/config/items";
import { GAME_ITEMS } from "@/config/items";
import type { ItemTrend, TrendDirection } from "./types";
import { calculateFrequency } from "./frequency";
import type { RoundLike } from "./helpers";

/**
 * حساب الاتجاه لكل عنصر
 * 
 * يقارن: التكرار الكلي vs التكرار في آخر N جولات
 */
export function calculateTrends(
  rounds: RoundLike[],
  recentWindow: number = 10,
  threshold: number = 2
): ItemTrend[] {
  const overall = calculateFrequency(rounds);
  const recent = calculateFrequency(rounds.slice(-recentWindow));

  return GAME_ITEMS.map((item) => {
    const overallItem = overall.find((f) => f.slug === item.slug)!;
    const recentItem = recent.find((f) => f.slug === item.slug)!;

    const delta = recentItem.percentage - overallItem.percentage;

    // تصنيف الاتجاه
    let direction: TrendDirection;
    if (rounds.length < recentWindow) {
      direction = "insufficient";
    } else if (Math.abs(delta) < threshold) {
      direction = "stable";
    } else if (delta > 0) {
      direction = "rising";
    } else {
      direction = "falling";
    }

    return {
      slug: item.slug,
      overallRate: overallItem.percentage,
      recentRate: recentItem.percentage,
      delta,
      direction,
    };
  });
}