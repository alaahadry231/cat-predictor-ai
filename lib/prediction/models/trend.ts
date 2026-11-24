import type { PredictionModel, RawScores, ModelInput } from "../types";
import { calculateTrends } from "@/lib/analytics/trend";
import { zeroScores } from "../utils";

/**
 * Trend Model
 * يعطي score أعلى للعناصر ذات الاتجاه الصاعد
 */
export const trendModel: PredictionModel = {
  name: "trend",
  version: "1.0.0",
  predict: (input: ModelInput): RawScores => {
    const scores = zeroScores();

    if (input.rounds.length < 5) return scores;

    const recentWindow = (input.options?.recentWindow as number) ?? 10;
    const trends = calculateTrends(input.rounds, recentWindow);

    for (const trend of trends) {
      if (trend.direction === "rising") {
        scores[trend.slug] = 3;
      } else if (trend.direction === "stable") {
        scores[trend.slug] = 2;
      } else if (trend.direction === "falling") {
        scores[trend.slug] = 1;
      } else {
        scores[trend.slug] = 0.5;
      }
    }

    return scores;
  },
};