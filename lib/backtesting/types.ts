import type { ItemSlug } from "@/config/items";
import type { Probabilities } from "@/lib/prediction/types";

/**
 * نتيجة backtest لجولة واحدة
 */
export interface BacktestRoundResult {
  roundNumber: number;
  /** العنصر الفعلي */
  actual: ItemSlug;
  /** العنصر المتوقع */
  predicted: ItemSlug;
  /** هل أصاب */
  isHit: boolean;
  /** ترتيب العنصر الفعلي في التوقع (1 = الأول) */
  actualRank: number;
  /** احتمالية العنصر الفعلي حسب النموذج */
  actualProbability: number;
  /** توزيع الاحتمالات الكامل */
  probabilities: Probabilities;
  /** هل العنصر الفعلي ضمن Top 3 */
  isTop3Hit: boolean;
  /** هل ضمن Top 5 */
  isTop5Hit: boolean;
  /** Brier score (lower is better) */
  brierScore: number;
  /** Log loss (lower is better) */
  logLoss: number;
}

/**
 * ملخص نتائج backtesting
 */
export interface BacktestSummary {
  modelName: string;
  modelVersion: string;
  /** عدد الجولات المختبرة */
  totalRounds: number;
  /** عدد الإصابات (Top 1) */
  hits: number;
  /** Hit rate (0-1) */
  hitRate: number;
  /** Top 3 accuracy */
  top3Accuracy: number;
  /** Top 5 accuracy */
  top5Accuracy: number;
  /** متوسط Brier score */
  averageBrierScore: number;
  /** متوسط Log loss */
  averageLogLoss: number;
  /** النتائج التفصيلية */
  results: BacktestRoundResult[];
}

/**
 * خيارات Backtesting
 */
export interface BacktestOptions {
  /** أقل عدد جولات تدريب مطلوب */
  minTrainingRounds?: number;
  /** النماذج اللي نختبرها */
  models?: string[];
}