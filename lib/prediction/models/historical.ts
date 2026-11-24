import type { PredictionModel, RawScores, ModelInput } from "../types";
import { calculateFrequency } from "@/lib/analytics/frequency";
import { zeroScores } from "../utils";

/**
 * Historical Frequency Model
 * يعتمد على تكرار العناصر تاريخياً
 */
export const historicalModel: PredictionModel = {
  name: "historical",
  version: "1.0.0",
  predict: (input: ModelInput): RawScores => {
    const scores = zeroScores();

    if (input.rounds.length === 0) return scores;

    const frequency = calculateFrequency(input.rounds);
    for (const f of frequency) {
      scores[f.slug] = f.percentage;
    }

    return scores;
  },
};