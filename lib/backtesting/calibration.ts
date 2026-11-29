import type { ItemSlug } from "@/config/items";
import { ITEMS_BY_SLUG } from "@/config/items";
import { runEnsemble } from "@/lib/prediction/ensemble";
import type { RoundLike } from "@/lib/analytics/helpers";

export interface CalibrationBin {
  /** النطاق (مثلاً 0-10%, 10-20%) */
  rangeMin: number;
  rangeMax: number;
  /** عدد التوقعات في هذا النطاق */
  totalPredictions: number;
  /** عدد الإصابات الفعلية */
  hits: number;
  /** النسبة الفعلية (hits / total) */
  actualRate: number;
  /** متوسط الاحتمال المتوقع */
  predictedRate: number;
}

export interface CalibrationResult {
  bins: CalibrationBin[];
  totalSamples: number;
  /** Brier Score الكلي (أقل = أفضل) */
  brierScore: number;
  /** ECE (Expected Calibration Error) — أقل = أفضل */
  expectedCalibrationError: number;
}

/**
 * حساب Calibration Chart
 * 
 * لكل توقع، نأخذ احتمالية العنصر الفعلي، ونشوف هل تحقق أم لا.
 * نجمعهم في 10 bins (0-10%, 10-20%, ...).
 */
export function calculateCalibration(
  rounds: RoundLike[],
  minTraining: number = 10
): CalibrationResult {
  if (rounds.length < minTraining + 5) {
    return {
      bins: [],
      totalSamples: 0,
      brierScore: 0,
      expectedCalibrationError: 0,
    };
  }

  const sorted = [...rounds].sort((a, b) => a.roundNumber - b.roundNumber);
  
  // 10 bins
  const numBins = 10;
  const binData: Array<{ sumProb: number; hits: number; total: number }> = 
    Array.from({ length: numBins }, () => ({ sumProb: 0, hits: 0, total: 0 }));

  let brierSum = 0;
  let totalSamples = 0;

  for (let i = minTraining; i < sorted.length; i++) {
    const training = sorted.slice(0, i);
    const actual = sorted[i].itemSlug;

    try {
      const output = runEnsemble({ rounds: training });
      
      // احتمالية العنصر الفعلي
      const prob = output.probabilities[actual] ?? 0;
      const actualProb = Math.min(0.999, Math.max(0.001, prob));

      // نحدد الـ bin (0-10% → bin 0، 10-20% → bin 1، إلخ)
      const binIndex = Math.min(numBins - 1, Math.floor(actualProb * numBins));
      
      binData[binIndex].sumProb += actualProb;
      binData[binIndex].total += 1;
      if (prob > 0 && output.topPrediction === actual) {
        binData[binIndex].hits += 1;
      }

      // Brier Score (للعنصر الفعلي فقط)
      brierSum += Math.pow(actualProb - (output.topPrediction === actual ? 1 : 0), 2);
      totalSamples++;
    } catch (err) {
      console.error(`خطأ في جولة #${sorted[i].roundNumber}:`, err);
    }
  }

  // نحوّل الـ bins لنتيجة نهائية
  const bins: CalibrationBin[] = [];
  let eceSum = 0;

  for (let b = 0; b < numBins; b++) {
    const data = binData[b];
    const rangeMin = b / numBins;
    const rangeMax = (b + 1) / numBins;

    if (data.total > 0) {
      const actualRate = data.hits / data.total;
      const predictedRate = data.sumProb / data.total;
      
      bins.push({
        rangeMin: rangeMin * 100,
        rangeMax: rangeMax * 100,
        totalPredictions: data.total,
        hits: data.hits,
        actualRate: actualRate * 100,
        predictedRate: predictedRate * 100,
      });

      // ECE (weighted by total)
      eceSum += Math.abs(actualRate - predictedRate) * data.total;
    }
  }

  const brierScore = totalSamples > 0 ? brierSum / totalSamples : 0;
  const ece = totalSamples > 0 ? eceSum / totalSamples : 0;

  return {
    bins,
    totalSamples,
    brierScore,
    expectedCalibrationError: ece,
  };
}