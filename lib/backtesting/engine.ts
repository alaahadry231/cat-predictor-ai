import type { ItemSlug } from "@/config/items";
import { runEnsemble } from "@/lib/prediction/ensemble";
import type { BacktestRoundResult, BacktestSummary } from "./types";
import { brierScore, logLoss, getActualRank } from "./metrics";

/**
 * Walk-Forward Backtesting
 * 
 * لكل جولة i (ابتداءً من minTrainingRounds):
 * - نستخدم الجولات 1..i-1 فقط لتوليد توقع
 * - نقارن بالحقيقة (الجولة i)
 * - نسجل النتيجة
 * 
 * ⚠️ هذا الأسلوب يمنع Data Leakage كلياً
 */
export function runBacktest(
  allRounds: Array<{ roundNumber: number; itemSlug: ItemSlug }>,
  options: { minTrainingRounds?: number; weightsOverride?: Record<string, number> } = {}
): BacktestSummary {
  const minTraining = options.minTrainingRounds ?? 5;
  const sorted = [...allRounds].sort((a, b) => a.roundNumber - b.roundNumber);

  const results: BacktestRoundResult[] = [];

  for (let i = minTraining; i < sorted.length; i++) {
    const trainingData = sorted.slice(0, i);
    const actualRound = sorted[i];

    // توليد التوقع بالبيانات "الماضية" فقط
    const prediction = runEnsemble(
      { rounds: trainingData },
      options.weightsOverride
    );

    const actual = actualRound.itemSlug;
    const actualRank = getActualRank(prediction.probabilities, actual);
    const actualProbability = prediction.probabilities[actual] ?? 0;

    results.push({
      roundNumber: actualRound.roundNumber,
      actual,
      predicted: prediction.topPrediction,
      isHit: prediction.topPrediction === actual,
      actualRank,
      actualProbability,
      probabilities: prediction.probabilities,
      isTop3Hit: actualRank <= 3,
      isTop5Hit: actualRank <= 5,
      brierScore: brierScore(prediction.probabilities, actual),
      logLoss: logLoss(prediction.probabilities, actual),
    });
  }

  const total = results.length;
  const hits = results.filter((r) => r.isHit).length;
  const top3Hits = results.filter((r) => r.isTop3Hit).length;
  const top5Hits = results.filter((r) => r.isTop5Hit).length;

  const avgBrier =
    total > 0 ? results.reduce((s, r) => s + r.brierScore, 0) / total : 0;
  const avgLogLoss =
    total > 0 ? results.reduce((s, r) => s + r.logLoss, 0) / total : 0;

  return {
    modelName: "ensemble",
    modelVersion: "1.0.0",
    totalRounds: total,
    hits,
    hitRate: total > 0 ? hits / total : 0,
    top3Accuracy: total > 0 ? top3Hits / total : 0,
    top5Accuracy: total > 0 ? top5Hits / total : 0,
    averageBrierScore: avgBrier,
    averageLogLoss: avgLogLoss,
    results,
  };
}