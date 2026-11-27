import type { PredictionModel, RawScores, ModelInput } from "../types";
import { ITEMS_BY_SLUG } from "@/config/items";
import { zeroScores } from "../utils";

/**
 * Category Model
 * يعطي boost للعناصر اللي من نفس تصنيف آخر ظهور
 */
export const categoryModel: PredictionModel = {
  name: "category",
  version: "1.0.0",
  predict: (input: ModelInput): RawScores => {
    const scores = zeroScores();
    if (input.rounds.length < 2) return scores;

    const sorted = [...input.rounds].sort((a, b) => a.roundNumber - b.roundNumber);
    const lastItem = sorted[sorted.length - 1].itemSlug;
    const lastCategory = ITEMS_BY_SLUG[lastItem]?.category;

    if (!lastCategory) return scores;

    // نعطي العناصر اللي من نفس تصنيف آخر ظهور score 2، والباقي 1
    for (const item of Object.keys(scores) as Array<keyof typeof scores>) {
      const itemCategory = ITEMS_BY_SLUG[item]?.category;
      scores[item] = itemCategory === lastCategory ? 2 : 1;
    }

    return scores;
  },
};