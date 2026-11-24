import { neon } from "@neondatabase/serverless";
import { runEnsemble } from "./ensemble";
import { calculateConfidence } from "./confidence";
import { ITEMS_BY_SLUG } from "@/config/items";
import type { ItemSlug } from "@/config/items";

const sql = neon(process.env.DATABASE_URL!);

async function testPrediction() {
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

  if (rounds.length < 2) {
    console.log("⚠️  نحتاج جولتين على الأقل لاختبار التوقع.");
    return;
  }

  // تشغيل Ensemble
  const output = runEnsemble({ rounds });
  const confidence = calculateConfidence(output);

  // النتيجة النهائية
  console.log("=== 🎯 التوقع النهائي (Ensemble) ===\n");
  console.log(
    `أقوى توقع: ${ITEMS_BY_SLUG[output.topPrediction].emoji} ${
      ITEMS_BY_SLUG[output.topPrediction].nameAr
    }`
  );
  console.log(
    `الاحتمال: ${(output.probabilities[output.topPrediction] * 100).toFixed(2)}%`
  );
  console.log(
    `مستوى الثقة: ${confidence.level.toUpperCase()} (${(confidence.score * 100).toFixed(0)}%)`
  );
  console.log("\n📋 أسباب مستوى الثقة:");
  confidence.reasons.forEach((r) => console.log(`   • ${r}`));

  // الترتيب الكامل
  console.log("\n=== 📊 الترتيب الكامل ===\n");
  console.log(
    "Rank  Item          Score    Prob%   Contributions"
  );
  console.log("─".repeat(80));

  for (const r of output.ranked) {
    const item = ITEMS_BY_SLUG[r.slug];
    const contribStr = Object.entries(r.contributions)
      .filter(([, v]) => v > 0)
      .map(([k, v]) => `${k.slice(0, 3)}=${v.toFixed(1)}`)
      .join(" ");

    console.log(
      `  ${r.rank.toString().padStart(2)}  ${item.emoji} ${item.nameAr.padEnd(10)}  ${r.score
        .toFixed(2)
        .padStart(5)}   ${(r.probability * 100).toFixed(2).padStart(5)}   ${contribStr}`
    );
  }

  // التحقق من مجموع الاحتمالات
  const probSum = Object.values(output.probabilities).reduce((a, b) => a + b, 0);
  console.log(`\n✅ مجموع الاحتمالات: ${(probSum * 100).toFixed(2)}% (يجب أن يكون 100%)`);
}

testPrediction().catch((err) => {
  console.error("❌ فشل:", err);
  process.exit(1);
});