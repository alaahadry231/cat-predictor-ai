import type { ConfidenceResult, PredictionOutput } from "./types";

/**
 * حساب مستوى الثقة في التوقع
 * 
 * ⚠️ Confidence ≠ Probability
 * - Probability: احتمالية ظهور عنصر معين
 * - Confidence: مدى ثقتنا في جودة التوقع نفسه
 */
export function calculateConfidence(
  output: PredictionOutput
): ConfidenceResult {
  const reasons: string[] = [];
  let score = 0;

  // 1) كمية البيانات (max 0.5) — عتبات أصرم
const dataCount = output.trainingDataCount;
if (dataCount < 30) {
  reasons.push(`البيانات قليلة جداً (${dataCount} جولة) — الحد الأدنى الموصى به 30`);
  score += 0.05;
} else if (dataCount < 60) {
  reasons.push(`بيانات محدودة (${dataCount} جولة)`);
  score += 0.2;
} else if (dataCount < 150) {
  reasons.push(`بيانات كافية (${dataCount} جولة)`);
  score += 0.35;
} else {
  reasons.push(`بيانات وفيرة (${dataCount} جولة)`);
  score += 0.5;
}

  // 2) الفرق بين الأول والثاني (max 0.3)
  const top1 = output.ranked[0];
  const top2 = output.ranked[1];
  if (top1 && top2) {
    const gap = top1.probability - top2.probability;
    if (gap > 0.15) {
      reasons.push("توقع واضح (فرق كبير بين الأول والثاني)");
      score += 0.3;
    } else if (gap > 0.05) {
      reasons.push("توقع معتدل الوضوح");
      score += 0.2;
    } else {
      reasons.push("توقع غير واضح (احتمالات متقاربة)");
      score += 0.1;
    }
  }

  // 3) اتفاق النماذج (max 0.2)
  const topSlugs = output.ranked.slice(0, 3).map((r) => r.slug);
  let agreementCount = 0;
  for (const slug of topSlugs) {
    // كم نموذج أعطى هذا العنصر score > 0؟
    let votes = 0;
    for (const r of output.ranked) {
      if (r.slug === slug && r.contributions) {
        votes = Object.values(r.contributions).filter((v) => v > 0).length;
        break;
      }
    }
    if (votes >= 4) agreementCount++;
  }

  if (agreementCount >= 2) {
    reasons.push("معظم النماذج تتفق");
    score += 0.2;
  } else if (agreementCount === 1) {
    reasons.push("بعض النماذج تتفق");
    score += 0.1;
  } else {
    reasons.push("النماذج متفرقة");
  }

  // التصنيف النهائي
  let level: "low" | "medium" | "high";
  if (score < 0.4) level = "low";
  else if (score < 0.7) level = "medium";
  else level = "high";

  return { score: Math.min(1, score), level, reasons };
}