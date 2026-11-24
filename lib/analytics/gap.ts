import type { ItemSlug } from "@/config/items";
import { GAME_ITEMS } from "@/config/items";
import type { ItemGap } from "./types";
import type { RoundLike } from "./helpers";

/**
 * حساب الفواصل الزمنية لكل عنصر
 * 
 * الفاصل = عدد الجولات بين ظهورين متتاليين للعنصر
 * مثال: لو ظهر العنصر في الجولة 1 والجولة 5 → الفاصل = 3 (جولات 2,3,4)
 */
export function calculateGaps(rounds: RoundLike[]): ItemGap[] {
  // ترتيب الجولات تصاعدياً
  const sorted = [...rounds].sort((a, b) => a.roundNumber - b.roundNumber);
  const lastRoundNumber = sorted[sorted.length - 1]?.roundNumber ?? 0;

  return GAME_ITEMS.map((item) => {
    // مواقع ظهور العنصر (أرقام الجولات)
    const appearances: number[] = [];
    for (const round of sorted) {
      if (round.itemSlug === item.slug) {
        appearances.push(round.roundNumber);
      }
    }

    // الفاصل الحالي = عدد الجولات منذ آخر ظهور
    const currentGap =
      appearances.length > 0
        ? lastRoundNumber - appearances[appearances.length - 1]
        : lastRoundNumber;

    // الفواصل بين الظهورات المتتالية
    const gaps: number[] = [];
    for (let i = 1; i < appearances.length; i++) {
      // الفاصل = (الموقع الحالي - الموقع السابق - 1)
      gaps.push(appearances[i] - appearances[i - 1] - 1);
    }

    const averageGap =
      gaps.length > 0
        ? gaps.reduce((sum, g) => sum + g, 0) / gaps.length
        : null;

    return {
      slug: item.slug,
      currentGap,
      averageGap,
      minGap: gaps.length > 0 ? Math.min(...gaps) : null,
      maxGap: gaps.length > 0 ? Math.max(...gaps) : null,
      gaps,
    };
  });
}

/**
 * مقارنة الفاصل الحالي مع المعدل التاريخي
 * 
 * - "normal": قريب من المعدل (ضمن 20%)
 * - "overdue": متأخر كثيراً (أكبر من المعدل بـ 50%+)
 * - "early": ظهر مؤخراً (أقل من المعدل بـ 50%-)
 */
export type GapStatus = "normal" | "overdue" | "early" | "insufficient";

export function getGapStatus(gap: ItemGap): GapStatus {
  if (gap.averageGap === null || gap.gaps.length < 2) {
    return "insufficient";
  }

  const ratio = gap.currentGap / (gap.averageGap + 1);

  if (ratio > 1.5) return "overdue";
  if (ratio < 0.5) return "early";
  return "normal";
}