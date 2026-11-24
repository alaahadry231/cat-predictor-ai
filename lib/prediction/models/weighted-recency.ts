import type { PredictionModel, RawScores, ModelInput } from "../types";
import { GAME_ITEMS } from "@/config/items";
import { zeroScores } from "../utils";

/**
 * Weighted Recency Model
 * يعطي وزناً متزايداً للجولات الأحدث (Exponential Decay)
 * 
 * الوزن = exp(-lambda * (المسافة من آخر جولة))
 * كل ما قل lambda، كل ما كانت الجولات القديمة مؤثرة أكثر
 */
export const weightedRecencyModel: PredictionModel = {
  name: "weighted-recency",
  version: "1.0.0",
  predict: (input: ModelInput): RawScores => {
    const scores = zeroScores();
    const lambda = (input.options?.lambda as number) ?? 0.15;

    if (input.rounds.length === 0) return scores;

    const sorted = [...input.rounds].sort((a, b) => a.roundNumber - b.roundNumber);
    const maxRound = sorted[sorted.length - 1].roundNumber;

    for (const round of sorted) {
      const distance = maxRound - round.roundNumber;
      const weight = Math.exp(-lambda * distance);
      scores[round.itemSlug] += weight;
    }

    // تحويل لنسبة مئوية
    const total = GAME_ITEMS.reduce((sum, item) => sum + scores[item.slug], 0);
    if (total > 0) {
      for (const item of GAME_ITEMS) {
        scores[item.slug] = (scores[item.slug] / total) * 100;
      }
    }

    return scores;
  },
};