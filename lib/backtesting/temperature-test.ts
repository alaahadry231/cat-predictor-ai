import { neon } from "@neondatabase/serverless";
import { runEnsemble } from "@/lib/prediction/ensemble";
import { ITEMS_BY_SLUG } from "@/config/items";
import type { ItemSlug } from "@/config/items";

const sql = neon(process.env.DATABASE_URL!);

async function testTemperatures() {
  console.log("🔄 جلب الجولات...\n");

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

  if (rounds.length < 20) {
    console.log("⚠️  نحتاج 20 جولة على الأقل");
    return;
  }

  const temperatures = [2, 3, 5, 7, 10];
  const minTraining = 10;

  console.log("=".repeat(70));
  console.log("🌡️  اختبار Softmax Temperature");
  console.log("=".repeat(70));
  console.log("");

  const results: Array<{
    temperature: number;
    top1Hits: number;
    top3Hits: number;
    top5Hits: number;
    total: number;
  }> = [];

  for (const temp of temperatures) {
    let top1Hits = 0;
    let top3Hits = 0;
    let top5Hits = 0;
    let total = 0;

    for (let i = minTraining; i < rounds.length; i++) {
      const training = rounds.slice(0, i);
      const actual = rounds[i].itemSlug;

      try {
        // نشغل الـ Ensemble مع temperature محددة
        const output = runEnsemble({ rounds: training });
        
        // نعيد ترتيب الاحتمالات باستخدام temperature مختلفة يدوياً
        const tempProbs = Object.entries(output.probabilities).map(([slug, p]) => ({
          slug: slug as ItemSlug,
          // نعيد حساب softmax بـ temperature محددة
          raw: Math.log(p + 1e-15) * temp, // تقريب عكسي
        }));
        
        // softmax يدوي
        const maxRaw = Math.max(...tempProbs.map((p) => p.raw));
        const exps = tempProbs.map((p) => Math.exp((p.raw - maxRaw)));
        const sum = exps.reduce((a, b) => a + b, 0);
        const normalized = tempProbs.map((p, i) => ({
          slug: p.slug,
          prob: exps[i] / sum,
        }));

        normalized.sort((a, b) => b.prob - a.prob);

        if (normalized[0].slug === actual) top1Hits++;
        if (normalized.slice(0, 3).some((n) => n.slug === actual)) top3Hits++;
        if (normalized.slice(0, 5).some((n) => n.slug === actual)) top5Hits++;
        total++;
      } catch (err) {
        console.error(`خطأ في الجولة #${rounds[i].roundNumber}:`, err);
      }
    }

    results.push({
      temperature: temp,
      top1Hits,
      top3Hits,
      top5Hits,
      total,
    });
  }

  // نعرض النتائج
  console.log("Temp  Top1%      Top3%      Top5%");
  console.log("─".repeat(50));
  
  let bestTemp = 5;
  let bestTop1 = 0;
  
  for (const r of results) {
    const t1 = (r.top1Hits / r.total) * 100;
    const t3 = (r.top3Hits / r.total) * 100;
    const t5 = (r.top5Hits / r.total) * 100;
    
    const marker = t1 > bestTop1 ? " 🏆" : "";
    if (t1 > bestTop1) {
      bestTop1 = t1;
      bestTemp = r.temperature;
    }
    
    console.log(
      `${r.temperature.toString().padStart(2)}    ${t1.toFixed(2).padStart(6)}%   ${t3.toFixed(2).padStart(6)}%   ${t5.toFixed(2).padStart(6)}%${marker}`
    );
  }

  console.log("");
  console.log("=".repeat(70));
  console.log(`🏆 أفضل temperature لـ Top 1: ${bestTemp} (${bestTop1.toFixed(2)}%)`);
  console.log("=".repeat(70));
  console.log("");
  console.log("💡 التوصية:");
  
  // نختار أفضل temperature
  const bestResult = results.find((r) => r.temperature === bestTemp)!;
  const currentResult = results.find((r) => r.temperature === 5)!;
  
  if (bestTemp === 5) {
    console.log("   ✅ الإعداد الحالي (5) هو الأفضل. لا تغيير مطلوب.");
  } else {
    const improvement = ((bestResult.top1Hits - currentResult.top1Hits) / currentResult.top1Hits) * 100;
    console.log(`   🔄 غيّر temperature من 5 إلى ${bestTemp}`);
    console.log(`   📈 التحسن المتوقع في Top 1: ${improvement.toFixed(1)}%`);
  }
}

testTemperatures().catch((err) => {
  console.error("❌ فشل:", err);
  process.exit(1);
});