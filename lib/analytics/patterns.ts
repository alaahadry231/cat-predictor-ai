import type { ItemSlug } from "@/config/items";
import { GAME_ITEMS } from "@/config/items";
import type { RoundLike } from "./helpers";

/**
 * نمط متكرر
 */
export interface Pattern {
  /** التسلسل (مثلاً: ["rooster", "corn"]) */
  sequence: ItemSlug[];
  /** عدد مرات التكرار */
  occurrences: number;
  /** احتمالية ظهور العنصر التالي */
  nextItem: ItemSlug | null;
  /** عدد مرات ظهور nextItem بعد هذا التسلسل */
  nextItemCount: number;
  /** الاحتمال الشرطي */
  probability: number;
}

/**
 * اكتشاف أنماط بطول 2 (زوج من العناصر)
 */
export function findPatterns(rounds: RoundLike[], length: number = 2): Pattern[] {
  if (rounds.length < length + 1) return [];

  const sorted = [...rounds].sort((a, b) => a.roundNumber - b.roundNumber);
  const sequenceMap = new Map<string, { count: number; next: Map<ItemSlug, number> }>();

  // نمشي على كل الجولات ونشوف التسلسلات
  for (let i = 0; i <= sorted.length - length - 1; i++) {
    const sequence = sorted.slice(i, i + length).map((r) => r.itemSlug);
    const nextItem = sorted[i + length]?.itemSlug;
    const key = sequence.join("→");

    if (!sequenceMap.has(key)) {
      sequenceMap.set(key, { count: 0, next: new Map() });
    }

    const entry = sequenceMap.get(key)!;
    entry.count++;
    if (nextItem) {
      entry.next.set(nextItem, (entry.next.get(nextItem) ?? 0) + 1);
    }
  }

  // نحوّل لـ Pattern[]
  const patterns: Pattern[] = [];
  for (const [key, entry] of sequenceMap) {
    if (entry.count < 2) continue; // نتجاهل الأنماط اللي ظهرت مرة وحدة

    const sequence = key.split("→") as ItemSlug[];
    
    // نلاقي أكثر عنصر تكرر بعد هذا التسلسل
    let bestNext: ItemSlug | null = null;
    let bestCount = 0;
    for (const [item, count] of entry.next) {
      if (count > bestCount) {
        bestNext = item;
        bestCount = count;
      }
    }

    patterns.push({
      sequence,
      occurrences: entry.count,
      nextItem: bestNext,
      nextItemCount: bestCount,
      probability: entry.count > 0 ? bestCount / entry.count : 0,
    });
  }

  // نرتب حسب الاحتمالية ثم عدد التكرارات
  return patterns.sort((a, b) => {
    if (b.probability !== a.probability) return b.probability - a.probability;
    return b.occurrences - a.occurrences;
  });
}

/**
 * اكتشاف دورات قصيرة (كل X جولات يظهر عنصر)
 */
export function findCycles(rounds: RoundLike[]): Array<{
  item: ItemSlug;
  cycleLength: number;
  occurrences: number;
  confidence: number;
}> {
  if (rounds.length < 20) return [];

  const sorted = [...rounds].sort((a, b) => a.roundNumber - b.roundNumber);
  const result: Array<{
    item: ItemSlug;
    cycleLength: number;
    occurrences: number;
    confidence: number;
  }> = [];

  for (const item of GAME_ITEMS) {
    // مواقع ظهور العنصر
    const appearances = sorted
      .filter((r) => r.itemSlug === item.slug)
      .map((r) => r.roundNumber);

    if (appearances.length < 5) continue;

    // الفواصل بين الظهورات
    const gaps: number[] = [];
    for (let i = 1; i < appearances.length; i++) {
      gaps.push(appearances[i] - appearances[i - 1]);
    }

    // نشوف أكثر فاصل متكرر
    const gapCount = new Map<number, number>();
    for (const g of gaps) {
      gapCount.set(g, (gapCount.get(g) ?? 0) + 1);
    }

    let bestGap = 0;
    let bestCount = 0;
    for (const [gap, count] of gapCount) {
      if (count > bestCount) {
        bestGap = gap;
        bestCount = count;
      }
    }

    if (bestGap > 0 && bestCount >= 3) {
      result.push({
        item: item.slug,
        cycleLength: bestGap,
        occurrences: bestCount,
        confidence: bestCount / gaps.length,
      });
    }
  }

  return result.sort((a, b) => b.confidence - a.confidence);
}