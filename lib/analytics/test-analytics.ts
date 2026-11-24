import { neon } from "@neondatabase/serverless";
import { buildAnalyticsSnapshot } from "./aggregate";
import type { RoundLike } from "./helpers";
import type { ItemSlug } from "@/config/items";

const sql = neon(process.env.DATABASE_URL!);

async function testAnalytics() {
  console.log("🔄 جلب الجولات من قاعدة البيانات...\n");

  const rows = await sql`
    SELECT round_number, item_slug 
    FROM rounds 
    ORDER BY round_number ASC
  `;

  const rounds: RoundLike[] = rows.map((r) => ({
    roundNumber: r.round_number as number,
    itemSlug: r.item_slug as ItemSlug,
  }));

  console.log(`📊 عدد الجولات: ${rounds.length}\n`);

  if (rounds.length === 0) {
    console.log("⚠️  لا توجد جولات. سجل بعض الجولات أولاً.");
    return;
  }

  const snapshot = buildAnalyticsSnapshot(rounds, { recentWindow: 10 });

  // التكرار
  console.log("=== 📈 التكرار (Frequency) ===");
  snapshot.frequency.forEach((f) => {
    console.log(`   ${f.slug.padEnd(10)} → ${f.count} (${f.percentage.toFixed(1)}%)`);
  });

  // الفواصل
  console.log("\n=== 📏 الفواصل (Gaps) ===");
  snapshot.gaps.forEach((g) => {
    console.log(
      `   ${g.slug.padEnd(10)} → current: ${g.currentGap}, avg: ${
        g.averageGap?.toFixed(2) ?? "—"
      }, gaps: [${g.gaps.join(",")}]`
    );
  });

  // الاتجاهات
  console.log("\n=== 📉 الاتجاهات (Trends) ===");
  snapshot.trends.forEach((t) => {
    console.log(
      `   ${t.slug.padEnd(10)} → ${t.direction.padEnd(12)} (overall: ${t.overallRate.toFixed(
        1
      )}%, recent: ${t.recentRate.toFixed(1)}%)`
    );
  });

  // الانتقالات
  console.log("\n=== 🔄 الانتقالات (Transitions) ===");
  console.log(`   إجمالي الانتقالات: ${snapshot.transitionMatrix.totalTransitions}`);
  const matrix = snapshot.transitionMatrix.matrix;
  let transitionCount = 0;
  for (const from in matrix) {
    for (const to in matrix[from as ItemSlug]) {
      const count = matrix[from as ItemSlug][to as ItemSlug];
      if (count > 0) {
        console.log(`   ${from} → ${to}: ${count}`);
        transitionCount++;
      }
    }
  }
  if (transitionCount === 0) {
    console.log("   (لا توجد انتقالات — نحتاج جولتين على الأقل)");
  }

  console.log(`\n✅ التحليل اكتمل في: ${snapshot.calculatedAt}`);
}

testAnalytics().catch((err) => {
  console.error("❌ فشل:", err);
  process.exit(1);
});