import type { PredictionModel, RawScores, ModelInput } from "../types";
import { GAME_ITEMS } from "@/config/items";
import { zeroScores } from "../utils";

/**
 * Pattern-Based Model
 * 
 * يعتمد على آخر جولتين ويبحث عن نمط متكرر في كل الجولات
 * 
 * مثال: لو آخر جولتين "ديك → طماطم"، والنموذج شاف هذا النمط 3 مرات
 * وكان "فلفل" يظهر بعده مرتين، بيعطي الفلفل أعلى score
 */
export const patternBasedModel: PredictionModel = {
  name: "pattern-based",
  version: "1.0.0",
  predict: (input: ModelInput): RawScores => {
    const scores = zeroScores();

    // نحتاج 4 جولات على الأقل (2 للبحث + 2 للنمط)
    if (input.rounds.length < 4) return scores;

    const sorted = [...input.rounds].sort((a, b) => a.roundNumber - b.roundNumber);
    
    // آخر جولتين (النمط الحالي)
    const lastTwo = sorted.slice(-2).map((r) => r.itemSlug);
    const currentPattern = lastTwo.join("→");

    // نمشي على كل الجولات السابقة (نستثني آخر جولتين لأنهم النمط الحالي)
    // نشوف كل مرة ظهر فيها نفس النمط، شو كان العنصر اللي بعده
    const patternOccurrences = new Map<string, number>();

    for (let i = 0; i < sorted.length - 2; i++) {
      const patternA = sorted[i].itemSlug;
      const patternB = sorted[i + 1].itemSlug;
      const patternKey = `${patternA}→${patternB}`;

      // هل هذا النمط يطابق النمط الحالي؟
      if (patternKey === currentPattern) {
        const nextItem = sorted[i + 2]?.itemSlug;
        if (nextItem) {
          patternOccurrences.set(nextItem, (patternOccurrences.get(nextItem) ?? 0) + 1);
        }
      }
    }

    // لو ما لقينا أي تطابق، نعطي كل العناصر score متساوي
    if (patternOccurrences.size === 0) {
      // نمط جديد: نعطي كل العناصر score صغير
      for (const item of GAME_ITEMS) {
        scores[item.slug] = 0.5;
      }
      return scores;
    }

    // نحوّل التكرارات لـ scores
    let maxCount = 0;
    for (const count of patternOccurrences.values()) {
      if (count > maxCount) maxCount = count;
    }

    // العنصر اللي ظهر أكثر بعد هذا النمط، يأخذ score أعلى
    for (const item of GAME_ITEMS) {
      const count = patternOccurrences.get(item.slug) ?? 0;
      scores[item.slug] = count > 0 ? (count / maxCount) * 100 : 0;
    }

    return scores;
  },
};