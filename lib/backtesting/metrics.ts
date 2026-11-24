import type { ItemSlug } from "@/config/items";
import { GAME_ITEMS } from "@/config/items";
import type { Probabilities } from "@/lib/prediction/types";

/**
 * Brier Score لعنصر واحد
 * 
 * Brier = (predicted_probability - actual_outcome)²
 * - actual = 1 لو العنصر ظهر، 0 لو ما ظهر
 * - كل ما قل، كل ما كان أفضل (0 = مثالي، 1 = سيء جداً)
 */
export function brierScore(
  probabilities: Probabilities,
  actual: ItemSlug
): number {
  let sum = 0;
  for (const item of GAME_ITEMS) {
    const predicted = probabilities[item.slug] ?? 0;
    const outcome = item.slug === actual ? 1 : 0;
    sum += Math.pow(predicted - outcome, 2);
  }
  return sum / GAME_ITEMS.length;
}

/**
 * Log Loss لعنصر واحد
 * 
 * LogLoss = -log(probability_of_actual_item)
 * - كل ما قل، كل ما كان أفضل
 * - نستخدم epsilon بسيط لتجنب log(0)
 */
export function logLoss(
  probabilities: Probabilities,
  actual: ItemSlug
): number {
  const epsilon = 1e-15;
  const prob = Math.max(epsilon, probabilities[actual] ?? 0);
  return -Math.log(prob);
}

/**
 * ترتيب العنصر الفعلي في التوقع
 * (1 = الأعلى احتمالاً)
 */
export function getActualRank(
  probabilities: Probabilities,
  actual: ItemSlug
): number {
  const sorted = GAME_ITEMS.map((i) => ({
    slug: i.slug,
    prob: probabilities[i.slug] ?? 0,
  })).sort((a, b) => b.prob - a.prob);

  return sorted.findIndex((s) => s.slug === actual) + 1;
}