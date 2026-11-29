import type { ItemSlug } from "@/config/items";
import { GAME_ITEMS, ITEMS_BY_SLUG, MEAT_ITEMS, VEGETABLE_ITEMS } from "@/config/items";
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
  categoryModel,
  patternBasedModel,
} from "./models";

/**
 * أوزان النماذج في الـ Ensemble
 * مجموع الأوزان = 1
 */
export const DEFAULT_WEIGHTS: Record<string, number> = {
  historical: 0.10,
  recent: 0.13,
  "weighted-recency": 0.12,
  gap: 0.10,              // خفضناها
  transition: 0.20,       // خفضناها
  trend: 0.08,
  category: 0.07,
  "pattern-based": 0.20,  // جديد — وزن عالي (لأنه بيلتقط الأنماط)
};

const ALL_MODELS: PredictionModel[] = [
  historicalModel,
  recentModel,
  weightedRecencyModel,
  gapModel,
  transitionModel,
  trendModel,
  categoryModel,
  patternBasedModel, // ✅ أضفنا النموذج الجديد هنا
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

/**
 * توليد 5 نتائج مقترحة (3 خضار + 2 لحوم)
 * بناءً على أعلى احتمالات من الـ Ensemble
 */
export function generateTop5Prediction(
  input: ModelInput
): {
  vegetables: Array<{ slug: ItemSlug; probability: number }>;
  meats: Array<{ slug: ItemSlug; probability: number }>;
} {
  const output = runEnsemble(input);
  
  // نرتب العناصر حسب الاحتمال
  const ranked = [...output.ranked].sort((a, b) => b.probability - a.probability);
  
  // نفصل الخضار عن اللحوم
  const rankedVeg = ranked.filter(r => 
    VEGETABLE_ITEMS.some(v => v.slug === r.slug)
  );
  const rankedMeat = ranked.filter(r => 
    MEAT_ITEMS.some(m => m.slug === r.slug)
  );

  return {
    vegetables: rankedVeg.slice(0, 3).map(r => ({ slug: r.slug, probability: r.probability })),
    meats: rankedMeat.slice(0, 2).map(r => ({ slug: r.slug, probability: r.probability })),
  };
}