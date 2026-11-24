import type { ItemSlug } from "@/config/items";
import type { AnalyticsSnapshot, ItemFrequency } from "./types";
import type { RoundLike } from "./helpers";
import { calculateFrequency } from "./frequency";
import { calculateGaps } from "./gap";
import { calculateTrends } from "./trend";
import { calculateTransitionMatrix } from "./transition";

/**
 * حساب لقطة تحليلية شاملة من مجموعة جولات
 * 
 * هذه الدالة تُستخدم في:
 * - صفحة Analytics
 * - Prediction Engine (كمصدر أساسي للبيانات)
 * - Insights
 * - Dashboard
 */
export function buildAnalyticsSnapshot(
  rounds: RoundLike[],
  options?: {
    recentWindow?: number;
    trendThreshold?: number;
  }
): AnalyticsSnapshot {
  const recentWindow = options?.recentWindow ?? 10;
  const trendThreshold = options?.trendThreshold ?? 2;

  return {
    totalRounds: rounds.length,
    frequency: calculateFrequency(rounds),
    gaps: calculateGaps(rounds),
    trends: calculateTrends(rounds, recentWindow, trendThreshold),
    transitionMatrix: calculateTransitionMatrix(rounds),
    calculatedAt: new Date().toISOString(),
  };
}

/**
 * الحصول على أكثر عنصر ظهوراً
 */
export function getMostFrequent(frequency: ItemFrequency[]): ItemSlug | null {
  if (frequency.length === 0) return null;
  const sorted = [...frequency].sort((a, b) => b.count - a.count);
  return sorted[0].count > 0 ? sorted[0].slug : null;
}

/**
 * الحصول على أقل عنصر ظهوراً (من اللي ظهروا فعلاً)
 */
export function getLeastFrequent(frequency: ItemFrequency[]): ItemSlug | null {
  const appeared = frequency.filter((f) => f.count > 0);
  if (appeared.length === 0) return null;
  const sorted = appeared.sort((a, b) => a.count - b.count);
  return sorted[0].slug;
}