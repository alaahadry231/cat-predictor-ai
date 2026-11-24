import type { ItemSlug } from "@/config/items";

/* ============================================================
   Frequency (التكرار)
   ============================================================ */

export interface ItemFrequency {
  slug: ItemSlug;
  count: number;
  percentage: number;
}

/* ============================================================
   Gaps (الفواصل الزمنية)
   ============================================================ */

export interface ItemGap {
  slug: ItemSlug;
  /** عدد الجولات منذ آخر ظهور (0 = ظهر في آخر جولة) */
  currentGap: number;
  /** متوسط الفواصل بين الظهورات */
  averageGap: number | null;
  /** أصغر فاصل */
  minGap: number | null;
  /** أكبر فاصل */
  maxGap: number | null;
  /** كل الفواصل السابقة */
  gaps: number[];
}

/* ============================================================
   Trend (الاتجاه)
   ============================================================ */

export type TrendDirection = "rising" | "falling" | "stable" | "insufficient";

export interface ItemTrend {
  slug: ItemSlug;
  /** الفترة الكلية */
  overallRate: number;
  /** الفترة الحديثة */
  recentRate: number;
  /** الفرق (recent - overall) */
  delta: number;
  /** الاتجاه */
  direction: TrendDirection;
}

/* ============================================================
   Transition (الانتقالات)
   ============================================================ */

export interface TransitionEntry {
  from: ItemSlug;
  to: ItemSlug;
  count: number;
  probability: number;
}

export interface TransitionMatrix {
  /** matrix[from][to] = عدد مرات الانتقال */
  matrix: Record<ItemSlug, Record<ItemSlug, number>>;
  /** إجمالي الانتقالات */
  totalTransitions: number;
}

/* ============================================================
   Aggregated Analysis (التحليل الشامل)
   ============================================================ */

export interface AnalyticsSnapshot {
  totalRounds: number;
  frequency: ItemFrequency[];
  gaps: ItemGap[];
  trends: ItemTrend[];
  transitionMatrix: TransitionMatrix;
  calculatedAt: string;
}