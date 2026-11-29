import type { ItemSlug } from "@/config/items";
import { GAME_ITEMS } from "@/config/items";
import { calculateFrequency } from "@/lib/analytics/frequency";
import { calculateGaps } from "@/lib/analytics/gap";
import { calculateTransitionMatrix } from "@/lib/analytics/transition";
import { getLastNRounds } from "@/lib/analytics/helpers";
import type { RoundLike } from "@/lib/analytics/helpers";

export interface ModelPerformance {
  modelName: string;
  hits: number;
  total: number;
  hitRate: number;
}

/**
 * تشغيل Backtesting لنموذج واحد
 */
function backtestModel(
  rounds: RoundLike[],
  modelFn: (training: RoundLike[]) => ItemSlug,
  minTraining: number = 10
): ModelPerformance {
  let hits = 0;
  let total = 0;

  for (let i = minTraining; i < rounds.length; i++) {
    const training = rounds.slice(0, i);
    const actual = rounds[i].itemSlug;
    const predicted = modelFn(training);

    if (predicted === actual) hits++;
    total++;
  }

  return {
    modelName: "unknown",
    hits,
    total,
    hitRate: total > 0 ? hits / total : 0,
  };
}

/**
 * مقارنة كل النماذج الستة
 */
export function compareAllModels(rounds: RoundLike[]): ModelPerformance[] {
  const sorted = [...rounds].sort((a, b) => a.roundNumber - b.roundNumber);
  const minTraining = 10;

  const models: Array<{
    name: string;
    fn: (training: RoundLike[]) => ItemSlug;
  }> = [
    {
      name: "Historical Frequency",
      fn: (training) => {
        const freq = calculateFrequency(training);
        return freq.reduce((a, b) => (a.count > b.count ? a : b)).slug;
      },
    },
    {
      name: "Recent Frequency (10)",
      fn: (training) => {
        const recent = getLastNRounds(training, 10);
        const freq = calculateFrequency(recent);
        return freq.reduce((a, b) => (a.count > b.count ? a : b)).slug;
      },
    },
    {
      name: "Recent Frequency (25)",
      fn: (training) => {
        const recent = getLastNRounds(training, 25);
        const freq = calculateFrequency(recent);
        return freq.reduce((a, b) => (a.count > b.count ? a : b)).slug;
      },
    },
    {
      name: "Gap Model",
      fn: (training) => {
        const gaps = calculateGaps(training);
        return gaps.reduce((a, b) => (a.currentGap > b.currentGap ? a : b)).slug;
      },
    },
    {
      name: "Transition Model",
      fn: (training) => {
        if (training.length < 2) return GAME_ITEMS[0].slug;
        const last = training[training.length - 1].itemSlug;
        const matrix = calculateTransitionMatrix(training);
        const row = matrix.matrix[last];
        
        let best: ItemSlug = GAME_ITEMS[0].slug;
        let bestCount = 0;
        for (const item of GAME_ITEMS) {
          const count = row[item.slug] ?? 0;
          if (count > bestCount) {
            best = item.slug;
            bestCount = count;
          }
        }
        return best;
      },
    },
    {
      name: "Weighted Recency",
      fn: (training) => {
        const scores = new Map<ItemSlug, number>();
        for (const item of GAME_ITEMS) scores.set(item.slug, 0);

        const maxRound = training[training.length - 1]?.roundNumber ?? 0;
        for (const r of training) {
          const distance = maxRound - r.roundNumber;
          const weight = Math.exp(-0.15 * distance);
          scores.set(r.itemSlug, (scores.get(r.itemSlug) ?? 0) + weight);
        }

        let best: ItemSlug = GAME_ITEMS[0].slug;
        let bestScore = -1;
        for (const [slug, score] of scores) {
          if (score > bestScore) {
            best = slug;
            bestScore = score;
          }
        }
        return best;
      },
    },
  ];

  return models.map((m) => {
    const result = backtestModel(sorted, m.fn, minTraining);
    return { ...result, modelName: m.name };
  });
}