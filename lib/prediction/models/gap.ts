import type { PredictionModel, RawScores, ModelInput } from "../types";
import { calculateGaps, getGapStatus } from "@/lib/analytics/gap";
import { zeroScores } from "../utils";

/**
 * Gap Model
 * يعتمد على الفواصل الزمنية — يعطي score أعلى للعناصر "المتأخرة"
 * 
 * ⚠️ مهم: لا يفترض أن العنصر المتأخر حتماً سيظهر (Gambler's Fallacy)
 * لكن يعطي إشارة احتمالية خفيفة، تُدمج مع نماذج أخرى.
 */
export const gapModel: PredictionModel = {
  name: "gap",
  version: "1.0.0",
  predict: (input: ModelInput): RawScores => {
    const scores = zeroScores();

    if (input.rounds.length < 3) return scores;

    const gaps = calculateGaps(input.rounds);

    for (const gap of gaps) {
      if (gap.averageGap === null || gap.averageGap === 0) {
        // العنصر ما ظهر مرتين بعد، نعطيه score منخفض
        scores[gap.slug] = 1;
        continue;
      }

      const status = getGapStatus(gap);

      // العناصر المتأخرة تأخذ score أعلى
      if (status === "overdue") {
        scores[gap.slug] = 3;
      } else if (status === "normal") {
        scores[gap.slug] = 2;
      } else if (status === "early") {
        scores[gap.slug] = 1;
      } else {
        scores[gap.slug] = 0.5;
      }
    }

    return scores;
  },
};