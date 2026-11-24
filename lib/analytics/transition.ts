import type { ItemSlug } from "@/config/items";
import { GAME_ITEMS } from "@/config/items";
import type { TransitionMatrix, TransitionEntry } from "./types";
import type { RoundLike } from "./helpers";

/**
 * بناء مصفوفة الانتقالات
 * 
 * matrix[from][to] = عدد مرات ظهور "to" بعد "from" مباشرة
 */
export function calculateTransitionMatrix(rounds: RoundLike[]): TransitionMatrix {
  const sorted = [...rounds].sort((a, b) => a.roundNumber - b.roundNumber);

  const matrix: Record<ItemSlug, Record<ItemSlug, number>> = {} as never;

  for (const from of GAME_ITEMS) {
    matrix[from.slug] = {} as Record<ItemSlug, number>;
    for (const to of GAME_ITEMS) {
      matrix[from.slug][to.slug] = 0;
    }
  }

  let totalTransitions = 0;

  for (let i = 1; i < sorted.length; i++) {
    const from = sorted[i - 1].itemSlug;
    const to = sorted[i].itemSlug;
    matrix[from][to] += 1;
    totalTransitions += 1;
  }

  return { matrix, totalTransitions };
}

/**
 * استخراج أفضل N انتقالات (الأكثر تكراراً)
 */
export function getTopTransitions(
  matrix: TransitionMatrix,
  topN: number = 10
): TransitionEntry[] {
  const entries: TransitionEntry[] = [];

  for (const from of GAME_ITEMS) {
    const row = matrix.matrix[from.slug];
    const rowTotal = Object.values(row).reduce((sum, v) => sum + v, 0);

    for (const to of GAME_ITEMS) {
      const count = row[to.slug];
      if (count > 0) {
        entries.push({
          from: from.slug,
          to: to.slug,
          count,
          probability: rowTotal > 0 ? count / rowTotal : 0,
        });
      }
    }
  }

  return entries.sort((a, b) => b.count - a.count).slice(0, topN);
}

/**
 * احتمال ظهور عنصر بعد عنصر آخر
 */
export function getTransitionProbability(
  matrix: TransitionMatrix,
  from: ItemSlug,
  to: ItemSlug
): number {
  const row = matrix.matrix[from];
  const rowTotal = Object.values(row).reduce((sum, v) => sum + v, 0);
  if (rowTotal === 0) return 0;
  return row[to] / rowTotal;
}