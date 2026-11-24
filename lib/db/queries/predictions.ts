import { sql } from "@/lib/db/connection";
import type { Prediction, ProbabilityDistribution, RankedItem } from "@/types";
import type { ItemSlug } from "@/config/items";

interface DBPredictionRow {
  id: string;
  target_round_number: number;
  created_at: Date;
  model_name: string;
  model_version: string;
  probability_distribution: ProbabilityDistribution;
  ranked_items: RankedItem[];
  top_prediction: ItemSlug;
  confidence_score: string | number;
  confidence_level: "low" | "medium" | "high";
  training_data_count: number;
  status: "pending" | "hit" | "miss" | "invalidated";
  evaluated_at: Date | null;
}

function mapPrediction(r: DBPredictionRow): Prediction {
  return {
    id: r.id,
    targetRoundNumber: r.target_round_number,
    createdAt: new Date(r.created_at).toISOString(),
    modelName: r.model_name,
    modelVersion: r.model_version,
    probabilityDistribution: r.probability_distribution,
    rankedItems: r.ranked_items,
    topPrediction: r.top_prediction,
    confidenceScore: Number(r.confidence_score),
    confidenceLevel: r.confidence_level,
    trainingDataCount: r.training_data_count,
    status: r.status,
    evaluatedAt: r.evaluated_at ? new Date(r.evaluated_at).toISOString() : null,
  };
}

/**
 * جلب توقع الجولة القادمة (إن وجد)
 */
export async function getPredictionForRound(roundNumber: number): Promise<Prediction | null> {
  const rows = (await sql`
    SELECT * FROM predictions
    WHERE target_round_number = ${roundNumber}
    LIMIT 1
  `) as DBPredictionRow[];

  return rows.length > 0 ? mapPrediction(rows[0]) : null;
}

/**
 * جلب آخر توقع (بغض النظر عن الجولة)
 */
export async function getLatestPrediction(): Promise<Prediction | null> {
  const rows = (await sql`
    SELECT * FROM predictions
    ORDER BY created_at DESC
    LIMIT 1
  `) as DBPredictionRow[];

  return rows.length > 0 ? mapPrediction(rows[0]) : null;
}

/**
 * جلب كل التوقعات (لصفحة Predictions)
 */
export async function getAllPredictions(limit: number = 50): Promise<Prediction[]> {
  const rows = (await sql`
    SELECT * FROM predictions
    ORDER BY created_at DESC
    LIMIT ${limit}
  `) as DBPredictionRow[];

  return rows.map(mapPrediction);
}

/**
 * جلب عدد التوقعات
 */
export async function getPredictionsCount(): Promise<number> {
  const rows = await sql`SELECT COUNT(*)::int as count FROM predictions`;
  return (rows[0]?.count as number) ?? 0;
}