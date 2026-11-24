import type { ItemSlug } from "@/config/items";
import { GAME_ITEMS } from "@/config/items";
import type {
  ModelInput,
  PredictionOutput,
  RawScores,
  PredictionModel,
} from "./types";
import { softmax, rankByScores, zeroScores } from "./utils";
import {
  historicalModel,
  recentModel,
  weightedRecencyModel,
  gapModel,
  transitionModel,
  trendModel,
} from "./models";

/**
 * أوزان النماذج في الـ Ensemble
 * مجموع الأوزان = 1
 */
export const DEFAULT_WEIGHTS: Record<string, number> = {
  historical: 0.20,
  recent: 0.20,
  "weighted-recency": 0.15,
  gap: 0.10,
  transition: 0.20,
  trend: 0.15,
};

const ALL_MODELS: PredictionModel[] = [
  historicalModel,
  recentModel,
  weightedRecencyModel,
  gapModel,
  transitionModel,
  trendModel,
];

/**
 * تشغيل الـ Ensemble Model
 */
export function runEnsemble(
  input: ModelInput,
  weightsOverride?: Record<string, number>
): PredictionOutput {
  const weights = { ...DEFAULT_WEIGHTS, ...weightsOverride };

  // 1) تشغيل كل نموذج
  const modelScores: Record<string, RawScores> = {};
  for (const model of ALL_MODELS) {
    try {
      modelScores[model.name] = model.predict(input);
    } catch (err) {
      console.error(`[ensemble] model ${model.name} failed:`, err);
      modelScores[model.name] = zeroScores();
    }
  }

  // 2) دمج Scores بأوزان
  const blended = zeroScores();
  for (const model of ALL_MODELS) {
    const weight = weights[model.name] ?? 0;
    const scores = modelScores[model.name];
    for (const item of GAME_ITEMS) {
      blended[item.slug] += (scores[item.slug] ?? 0) * weight;
    }
  }

  // 3) تحويل لاحتمالات مجموعها 100% (Softmax)
  const probabilities = softmax(blended, 5);

  // 4) ترتيب العناصر
  const rankedByScore = rankByScores(blended);

  const ranked = rankedByScore.map((entry, idx) => {
    const contributions: Record<string, number> = {};
    for (const model of ALL_MODELS) {
      const weight = weights[model.name] ?? 0;
      contributions[model.name] = (modelScores[model.name][entry.slug] ?? 0) * weight;
    }

    return {
      rank: idx + 1,
      slug: entry.slug,
      score: entry.score,
      probability: probabilities[entry.slug],
      contributions,
    };
  });

  return {
    ranked,
    probabilities,
    topPrediction: ranked[0].slug,
    trainingDataCount: input.rounds.length,
    modelName: "ensemble",
    modelVersion: "1.0.0",
  };
}