import { sql } from "@/lib/db/connection";
import { ITEMS_BY_SLUG, GAME_ITEMS } from "@/config/items";
import type { ItemSlug } from "@/config/items";
import type { DashboardStats } from "@/types";

/**
 * إحصائيات سريعة للوحة التحكم
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  // إجمالي الجولات + آخر رقم جولة
  const roundsInfo = await sql`
    SELECT 
      COUNT(*)::int as total_rounds,
      COALESCE(MAX(round_number), 0)::int as last_round_number
    FROM rounds
  `;
  const totalRounds = (roundsInfo[0]?.total_rounds as number) ?? 0;
  const lastRoundNumber =
    totalRounds > 0 ? (roundsInfo[0]?.last_round_number as number) : null;

  // إجمالي التوقعات
  const predsInfo = await sql`SELECT COUNT(*)::int as count FROM predictions`;
  const totalPredictions = (predsInfo[0]?.count as number) ?? 0;

  // أكثر/أقل عنصر ظهوراً
  let mostFrequentItem: ItemSlug | null = null;
  let leastFrequentItem: ItemSlug | null = null;

  if (totalRounds > 0) {
    const counts = await sql`
      SELECT item_slug, COUNT(*)::int as count
      FROM rounds
      GROUP BY item_slug
      ORDER BY count DESC
    `;

    if (counts.length > 0) {
      mostFrequentItem = counts[0].item_slug as ItemSlug;
      // الأقل = من العناصر اللي ظهرت فقط
      leastFrequentItem = counts[counts.length - 1].item_slug as ItemSlug;
    }
  }

  return {
    totalRounds,
    totalPredictions,
    lastRoundNumber,
    mostFrequentItem,
    leastFrequentItem,
    historicalAccuracy: null, // لسا ما في توقعات مقيّمة
    recentAccuracy: null,
  };
}

/**
 * آخر N جولات
 */
export async function getRecentRounds(limit: number = 10) {
  const rows = await sql`
    SELECT id, round_number, item_slug, notes, created_at
    FROM rounds
    ORDER BY round_number DESC
    LIMIT ${limit}
  `;

  return rows.map((r) => ({
    id: r.id as string,
    roundNumber: r.round_number as number,
    itemSlug: r.item_slug as ItemSlug,
    notes: r.notes as string | null,
    createdAt: (r.created_at as Date).toISOString(),
  }));
}

/**
 * إحصائيات كل عنصر (بسيطة للـ Dashboard)
 */
export async function getItemsFrequency(): Promise<
  Array<{ slug: ItemSlug; count: number; percentage: number }>
> {
  const rows = await sql`
    SELECT item_slug, COUNT(*)::int as count
    FROM rounds
    GROUP BY item_slug
  `;

  const countsMap = new Map<string, number>();
  rows.forEach((r) => countsMap.set(r.item_slug as string, r.count as number));

  const total = rows.reduce((sum, r) => sum + (r.count as number), 0);

  return GAME_ITEMS.map((item) => {
    const count = countsMap.get(item.slug) ?? 0;
    return {
      slug: item.slug,
      count,
      percentage: total > 0 ? (count / total) * 100 : 0,
    };
  });
}