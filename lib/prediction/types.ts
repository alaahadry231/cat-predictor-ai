import type { ItemSlug } from "@/config/items";

/**
 * كل نموذج بيرجع Record<ItemSlug, number>
 * الأرقام خام (Scores) — مش احتمالات بعد
 */
export type RawScores = Record<ItemSlug, number>;

/**
 * احتمالات مجموعها = 1 (100%)
 */
export type Probabilities = Record<ItemSlug, number>;

/**
 * مدخلات كل نموذج
 */
export interface ModelInput {
  /** كل الجولات مرتبة تصاعدياً */
  rounds: Array<{ roundNumber: number; itemSlug: ItemSlug }>;
  /** إعدادات النموذج */
  options?: Record<string, unknown>;
}

/**
 * واجهة موحدة لكل نموذج
 */
export interface PredictionModel {
  name: string;
  version: string;
  predict: (input: ModelInput) => RawScores;
}

/**
 * نتيجة توقع كاملة
 */
export interface PredictionOutput {
  /** ترتيب العناصر */
  ranked: Array<{
    rank: number;
    slug: ItemSlug;
    score: number;
    probability: number;
    contributions: Record<string, number>; // مساهمة كل نموذج
  }>;
  /** توزيع الاحتمالات */
  probabilities: Probabilities;
  /** أعلى عنصر */
  topPrediction: ItemSlug;
  /** عدد الجولات المستخدمة */
  trainingDataCount: number;
  /** اسم النموذج */
  modelName: string;
  modelVersion: string;
}

/**
 * مستوى الثقة
 */
export type ConfidenceLevel = "low" | "medium" | "high";

export interface ConfidenceResult {
  score: number; // 0 إلى 1
  level: ConfidenceLevel;
  reasons: string[];
}