import { sql } from "@/lib/db/connection";
import type { ItemSlug } from "@/config/items";
import type {
  Prediction,
  ProbabilityDistribution,
  RankedItem,
} from "@/types";

export interface SavePredictionInput {
  targetRoundNumber: number;
  modelName: string;
  modelVersion: string;
  probabilityDistribution: ProbabilityDistribution;
  rankedItems: RankedItem[];
  topPrediction: ItemSlug;
  confidenceScore: number;
  confidenceLevel: "low" | "medium" | "high";
  trainingDataCount: number;
}

/**
 * حفظ توقع في قاعدة البيانات (قبل الجولة)
 */
export async function savePrediction(
  input: SavePredictionInput
): Promise<{ id: string }> {
  const rows = (await sql`
    INSERT INTO predictions (
      target_round_number,
      model_name,
      model_version,
      probability_distribution,
      ranked_items,
      top_prediction,
      confidence_score,
      confidence_level,
      training_data_count,
      status
    ) VALUES (
      ${input.targetRoundNumber},
      ${input.modelName},
      ${input.modelVersion},
      ${JSON.stringify(input.probabilityDistribution)}::jsonb,
      ${JSON.stringify(input.rankedItems)}::jsonb,
      ${input.topPrediction},
      ${input.confidenceScore},
      ${input.confidenceLevel},
      ${input.trainingDataCount},
      'pending'
    )
    ON CONFLICT (target_round_number, model_name, model_version) 
    DO UPDATE SET
      probability_distribution = EXCLUDED.probability_distribution,
      ranked_items = EXCLUDED.ranked_items,
      top_prediction = EXCLUDED.top_prediction,
      confidence_score = EXCLUDED.confidence_score,
      confidence_level = EXCLUDED.confidence_level,
      training_data_count = EXCLUDED.training_data_count
    RETURNING id
  `) as { id: string }[];

  return { id: rows[0].id };
}

/**
 * حذف التوقعات المرتبطة بجولة (عند تعديل/حذف الجولة)
 */
export async function invalidatePrediction(
  targetRoundNumber: number
): Promise<void> {
  await sql`
    UPDATE predictions
    SET status = 'invalidated'
    WHERE target_round_number = ${targetRoundNumber}
    AND status = 'pending'
  `;
}