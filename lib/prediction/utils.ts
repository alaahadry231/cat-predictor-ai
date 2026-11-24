import type { ItemSlug } from "@/config/items";
import { GAME_ITEMS } from "@/config/items";
import type { RawScores, Probabilities } from "./types";

/**
 * تحويل Scores خام لاحتمالات مجموعها 100% باستخدام Softmax
 * 
 * Softmax: p_i = exp(s_i / T) / sum(exp(s_j / T))
 * - T (temperature): كل ما زاد، كل ما كان التوزيع أكثر تسطحاً
 */
export function softmax(scores: RawScores, temperature: number = 1): Probabilities {
  const items = GAME_ITEMS.map((i) => i.slug);

  // نطرح max للاستقرار العددي (لتجنب overflow)
  const maxScore = Math.max(...items.map((slug) => scores[slug] ?? 0));
  const exps = items.map((slug) =>
    Math.exp(((scores[slug] ?? 0) - maxScore) / temperature)
  );
  const sum = exps.reduce((a, b) => a + b, 0);

  const result = {} as Probabilities;
  items.forEach((slug, i) => {
    result[slug] = sum > 0 ? exps[i] / sum : 1 / items.length;
  });

  return result;
}

/**
 * تسوية خطية (Normalization) — لو الأرقام كلها موجبة
 */
export function normalize(scores: RawScores): Probabilities {
  const items = GAME_ITEMS.map((i) => i.slug);
  const sum = items.reduce((s, slug) => s + Math.max(0, scores[slug] ?? 0), 0);

  const result = {} as Probabilities;
  items.forEach((slug) => {
    result[slug] = sum > 0 ? Math.max(0, scores[slug] ?? 0) / sum : 1 / items.length;
  });

  return result;
}

/**
 * إنشاء Scores صفرية لكل العناصر
 */
export function zeroScores(): RawScores {
  const result = {} as RawScores;
  GAME_ITEMS.forEach((item) => {
    result[item.slug] = 0;
  });
  return result;
}

/**
 * ترتيب العناصر حسب Score (تنازلياً)
 */
export function rankByScores(scores: RawScores): Array<{
  slug: ItemSlug;
  score: number;
}> {
  return GAME_ITEMS.map((item) => ({
    slug: item.slug,
    score: scores[item.slug] ?? 0,
  })).sort((a, b) => b.score - a.score);
}

/**
 * دمج Scores من عدة نماذج بأوزان
 */
export function blendScores(
  contributions: Array<{ scores: RawScores; weight: number }>
): RawScores {
  const result = zeroScores();

  for (const { scores, weight } of contributions) {
    for (const item of GAME_ITEMS) {
      result[item.slug] += (scores[item.slug] ?? 0) * weight;
    }
  }

  return result;
}