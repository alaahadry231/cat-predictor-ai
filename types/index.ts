import type { ItemSlug } from "@/config/items";

/* ============================================================
   الجولات (Rounds)
   ============================================================ */

export interface Round {
  id: string;
  roundNumber: number;
  itemSlug: ItemSlug;
  notes: string | null;
  createdAt: string;
}

/** مسودة إدخال جولة (قبل الحفظ) */
export interface RoundDraft {
  itemSlug: ItemSlug | null;
  notes: string;
}

/* ============================================================
   الاحتمالات (Probabilities)
   ============================================================ */

/** توزيع احتمالي: كل عنصر له احتمال (0 إلى 1) */
export type ProbabilityDistribution = Record<ItemSlug, number>;

/** ترتيب عنصر في التوقع */
export interface RankedItem {
  rank: number;
  slug: ItemSlug;
  probability: number;
  score: number;
  confidence: number;
}

/* ============================================================
   التوقعات (Predictions)
   ============================================================ */

export type PredictionStatus =
  | "pending"      // تم إنشاؤه، ما تم تقييمه بعد
  | "hit"          // أصاب
  | "miss"         // أخطأ
  | "invalidated"; // أُلغي (مثلاً تعديل بيانات)

export type ConfidenceLevel = "low" | "medium" | "high";

export interface Prediction {
  id: string;
  targetRoundNumber: number;
  createdAt: string;

  modelName: string;
  modelVersion: string;

  probabilityDistribution: ProbabilityDistribution;
  rankedItems: RankedItem[];
  topPrediction: ItemSlug;

  confidenceScore: number;
  confidenceLevel: ConfidenceLevel;

  trainingDataCount: number;

  status: PredictionStatus;
  evaluatedAt: string | null;
}

/* ============================================================
   الإحصائيات (Statistics)
   ============================================================ */

export interface ItemStats {
  slug: ItemSlug;
  totalOccurrences: number;
  historicalProbability: number;
  lastSeenRound: number | null;
  currentGap: number;
  averageGap: number | null;
}

export interface DashboardStats {
  totalRounds: number;
  totalPredictions: number;
  lastRoundNumber: number | null;
  mostFrequentItem: ItemSlug | null;
  leastFrequentItem: ItemSlug | null;
  historicalAccuracy: number | null;
  recentAccuracy: number | null;
}

/* ============================================================
   أداء التوقعات (Performance)
   ============================================================ */

export interface ModelPerformance {
  modelName: string;
  modelVersion: string;
  evaluatedPredictions: number;
  hitRate: number;
  top3Accuracy: number;
  recentPerformance: number | null;
}