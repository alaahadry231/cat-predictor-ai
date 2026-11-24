"use server";

import { getAllRounds } from "@/lib/db/queries/rounds";
import { runBacktest } from "@/lib/backtesting/engine";
import type { BacktestSummary } from "@/lib/backtesting/types";
import type { ItemSlug } from "@/config/items";

export async function getBacktestSummaryAction(): Promise<{
  success: true;
  data: BacktestSummary;
} | {
  success: false;
  error: string;
}> {
  try {
    const rounds = await getAllRounds();

    if (rounds.length < 6) {
      return {
        success: false,
        error: `نحتاج 6 جولات على الأقل للـ Backtesting (عندك ${rounds.length})`,
      };
    }

    const roundsForModel = rounds.map((r) => ({
      roundNumber: r.roundNumber,
      itemSlug: r.itemSlug as ItemSlug,
    }));

    const summary = runBacktest(roundsForModel, { minTrainingRounds: 5 });

    return { success: true, data: summary };
  } catch (err) {
    console.error("[getBacktestSummaryAction]", err);
    return { success: false, error: "فشل تشغيل Backtesting" };
  }
}