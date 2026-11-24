import type { PredictionModel, RawScores, ModelInput } from "../types";
import { GAME_ITEMS } from "@/config/items";
import { calculateTransitionMatrix } from "@/lib/analytics/transition";
import { zeroScores } from "../utils";

/**
 * Transition Model
 * يعتمد على ما ظهر "بعد" العنصر الأخير في الجولة السابقة
 */
export const transitionModel: PredictionModel = {
  name: "transition",
  version: "1.0.0",
  predict: (input: ModelInput): RawScores => {
    const scores = zeroScores();

    if (input.rounds.length < 2) return scores;

    const sorted = [...input.rounds].sort((a, b) => a.roundNumber - b.roundNumber);
    const lastItem = sorted[sorted.length - 1].itemSlug;

    const matrix = calculateTransitionMatrix(input.rounds);
    const row = matrix.matrix[lastItem];
    const rowTotal = Object.values(row).reduce((sum, v) => sum + v, 0);

    if (rowTotal === 0) {
      // ما في انتقالات مسجلة من العنصر الأخير
      for (const item of GAME_ITEMS) {
        scores[item.slug] = 1;
      }
      return scores;
    }

    for (const item of GAME_ITEMS) {
      scores[item.slug] = ((row[item.slug] ?? 0) / rowTotal) * 100;
    }

    return scores;
  },
};