"use server";

import { revalidatePath } from "next/cache";
import { getAllRounds, getLastRoundNumber } from "@/lib/db/queries/rounds";
import {
  getPredictionForRound,
  getLatestPrediction,
} from "@/lib/db/queries/predictions";
import { savePrediction } from "@/lib/db/queries/save-predictions";
import { runEnsemble } from "@/lib/prediction/ensemble";
import { calculateConfidence } from "@/lib/prediction/confidence";
import type { ItemSlug } from "@/config/items";

type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

/**
 * توليد توقع للجولة القادمة وحفظه تلقائياً
 * 
 * - يجلب كل الجولات السابقة
 * - يشغّل الـ Ensemble
 * - يحسب Confidence
 * - يحفظ في جدول predictions
 */
export async function generateAndSavePredictionAction(): Promise<
  ActionResult<{ targetRoundNumber: number; predictionId: string }>
> {
  try {
    // 1) جلب البيانات
    const rounds = await getAllRounds();
    const lastRound = await getLastRoundNumber();

    if (rounds.length < 2) {
      return {
        success: false,
        error: "نحتاج جولتين على الأقل لتوليد توقع",
      };
    }

    const targetRound = lastRound + 1;

    // 2) تشغيل الـ Ensemble
    const roundsForModel = rounds.map((r) => ({
      roundNumber: r.roundNumber,
      itemSlug: r.itemSlug as ItemSlug,
    }));

    const output = runEnsemble({ rounds: roundsForModel });
    const confidence = calculateConfidence(output);

    // 3) حفظ التوقع
    const { id } = await savePrediction({
      targetRoundNumber: targetRound,
      modelName: output.modelName,
      modelVersion: output.modelVersion,
      probabilityDistribution: output.probabilities,
      rankedItems: output.ranked.map((r) => ({
        rank: r.rank,
        slug: r.slug,
        probability: r.probability,
        score: r.score,
        confidence: confidence.score,
      })),
      topPrediction: output.topPrediction,
      confidenceScore: confidence.score,
      confidenceLevel: confidence.level,
      trainingDataCount: output.trainingDataCount,
    });

    revalidatePath("/dashboard");
    revalidatePath("/predictions");
    revalidatePath("/rounds");

    return {
      success: true,
      data: { targetRoundNumber: targetRound, predictionId: id },
    };
  } catch (err) {
    console.error("[generateAndSavePredictionAction]", err);
    return { success: false, error: "حدث خطأ أثناء توليد التوقع" };
  }
}

/**
 * جلب التوقع الحالي للجولة القادمة
 */
export async function getCurrentPredictionAction() {
  try {
    const lastRound = await getLastRoundNumber();
    const targetRound = lastRound + 1;

    // أولاً: هل عندنا توقع محفوظ لهذه الجولة؟
    const saved = await getPredictionForRound(targetRound);
    if (saved) {
      return { success: true as const, data: saved };
    }

    // ثانياً: ما في توقع محفوظ → نرجع آخر توقع (للعرض فقط)
    const latest = await getLatestPrediction();
    return { success: true as const, data: latest };
  } catch (err) {
    console.error("[getCurrentPredictionAction]", err);
    return { success: false as const, error: "فشل جلب التوقع" };
  }
}