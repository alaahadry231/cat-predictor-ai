import type { PredictionModel, RawScores, ModelInput } from "../types";
import { calculateFrequency } from "@/lib/analytics/frequency";
import { getLastNRounds } from "@/lib/analytics/helpers";
import { zeroScores } from "../utils";

/**
 * Recent Frequency Model
 * يعتمد على تكرار العناصر في آخر N جولات فقط
 */
export const recentModel: PredictionModel = {
  name: "recent",
  version: "1.0.0",
  predict: (input: ModelInput): RawScores => {
    const scores = zeroScores();
    const window = (input.options?.window as number) ?? 10;

    if (input.rounds.length === 0) return scores;

    const recentRounds = getLastNRounds(input.rounds, window);
    const frequency = calculateFrequency(recentRounds);

    for (const f of frequency) {
      scores[f.slug] = f.percentage;
    }

    return scores;
  },
};