import type { ItemSlug } from "@/config/items";
import { GAME_ITEMS } from "@/config/items";

/**
 * سجل مبسط لجولة (يكفي للتحليل)
 */
export interface RoundLike {
  roundNumber: number;
  itemSlug: ItemSlug;
}

/**
 * التحقق من كفاية البيانات
 */
export function hasEnoughData(roundsCount: number, minRequired: number): boolean {
  return roundsCount >= minRequired;
}

/**
 * استخراج سلسلة العناصر من الجولات (مرتبة تصاعدياً)
 */
export function getItemSequence(rounds: RoundLike[]): ItemSlug[] {
  return [...rounds]
    .sort((a, b) => a.roundNumber - b.roundNumber)
    .map((r) => r.itemSlug);
}

/**
 * آخر N جولات
 */
export function getLastNRounds(rounds: RoundLike[], n: number): RoundLike[] {
  return [...rounds]
    .sort((a, b) => a.roundNumber - b.roundNumber)
    .slice(-n);
}

/**
 * إرجاع مصفوفة فارغة لكل عنصر
 */
export function emptyByItem<T>(factory: (slug: ItemSlug) => T): Record<ItemSlug, T> {
  return GAME_ITEMS.reduce(
    (acc, item) => {
      acc[item.slug] = factory(item.slug);
      return acc;
    },
    {} as Record<ItemSlug, T>
  );
}

/**
 * تقريب آمن للأرقام
 */
export function safeRatio(numerator: number, denominator: number): number {
  if (denominator === 0) return 0;
  return numerator / denominator;
}