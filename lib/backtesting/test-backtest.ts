import { neon } from "@neondatabase/serverless";
import { runBacktest } from "./engine";
import { ITEMS_BY_SLUG } from "@/config/items";
import type { ItemSlug } from "@/config/items";

const sql = neon(process.env.DATABASE_URL!);

async function testBacktest() {
  console.log("🔄 جلب الجولات من قاعدة البيانات...\n");

  const rows = await sql`
    SELECT round_number, item_slug 
    FROM rounds 
    ORDER BY round_number ASC
  `;

  const rounds = rows.map((r) => ({
    roundNumber: r.round_number as number,
    itemSlug: r.item_slug as ItemSlug,
  }));

  console.log(`📊 عدد الجولات: ${rounds.length}\n`);

  if (rounds.length < 6) {
    console.log("⚠️  نحتاج 6 جولات على الأقل للـ backtest (5 تدريب + 1 اختبار)");
    return;
  }

  const summary = runBacktest(rounds, { minTrainingRounds: 5 });

  // ===== الملخص =====
  console.log("=== 🎯 ملخص Backtesting ===\n");
  console.log(`   جولات مختبرة: ${summary.totalRounds}`);
  console.log(`   إصابات (Top 1): ${summary.hits} / ${summary.totalRounds}`);
  console.log(`   Hit Rate: ${(summary.hitRate * 100).toFixed(2)}%`);
  console.log(`   Top 3 Accuracy: ${(summary.top3Accuracy * 100).toFixed(2)}%`);
  console.log(`   Top 5 Accuracy: ${(summary.top5Accuracy * 100).toFixed(2)}%`);
  console.log(`   متوسط Brier Score: ${summary.averageBrierScore.toFixed(4)}`);
  console.log(`   متوسط Log Loss: ${summary.averageLogLoss.toFixed(4)}`);

  // ===== التفاصيل =====
  console.log("\n=== 📋 التفاصيل جولة بجولة ===\n");
  console.log("Round  Actual           Predicted        Hit?  Rank  Prob%   Brier   LogLoss");
  console.log("─".repeat(85));

  for (const r of summary.results) {
    const actualItem = ITEMS_BY_SLUG[r.actual];
    const predictedItem = ITEMS_BY_SLUG[r.predicted];

    console.log(
      `  #${r.roundNumber.toString().padStart(2)}  ` +
        `${actualItem.emoji} ${actualItem.nameAr.padEnd(10)}  ` +
        `${predictedItem.emoji} ${predictedItem.nameAr.padEnd(10)}  ` +
        `${r.isHit ? "✅" : "❌"}    ` +
        `${r.actualRank.toString().padStart(2)}    ` +
        `${(r.actualProbability * 100).toFixed(2).padStart(5)}   ` +
        `${r.brierScore.toFixed(4)}  ` +
        `${r.logLoss.toFixed(4)}`
    );
  }

  console.log("\n✅ اكتمل الـ Backtest");
}

testBacktest().catch((err) => {
  console.error("❌ فشل:", err);
  process.exit(1);
});