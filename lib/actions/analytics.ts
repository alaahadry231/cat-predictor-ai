"use server";

import { getAllRounds } from "@/lib/db/queries/rounds";
import { buildAnalyticsSnapshot } from "@/lib/analytics/aggregate";
import type { AnalyticsSnapshot } from "@/lib/analytics/types";
import type { ItemSlug } from "@/config/items";

export async function getAnalyticsSnapshotAction(): Promise<{
  success: true;
  data: AnalyticsSnapshot;
} | {
  success: false;
  error: string;
}> {
  try {
    const rounds = await getAllRounds();

    if (rounds.length === 0) {
      return { success: false, error: "لا توجد جولات مسجلة بعد" };
    }

    const roundsForModel = rounds.map((r) => ({
      roundNumber: r.roundNumber,
      itemSlug: r.itemSlug as ItemSlug,
    }));

    const snapshot = buildAnalyticsSnapshot(roundsForModel, {
      recentWindow: 10,
    });

    return { success: true, data: snapshot };
  } catch (err) {
    console.error("[getAnalyticsSnapshotAction]", err);
    return { success: false, error: "فشل تحميل التحليلات" };
  }
}

export async function getAllRoundsForChartAction() {
  try {
    const rounds = await getAllRounds();
    return { success: true as const, data: rounds };
  } catch (err) {
    console.error("[getAllRoundsForChartAction]", err);
    return { success: false as const, error: "فشل جلب الجولات" };
  }
}