import { neon } from "@neondatabase/serverless";
import { generateTop5Prediction } from "@/lib/prediction/ensemble";
import { ITEMS_BY_SLUG } from "@/config/items";
import type { ItemSlug } from "@/config/items";

const sql = neon(process.env.DATABASE_URL!);

async function testTop5Backtest() {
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

  if (rounds.length < 10) {
    console.log("⚠️  نحتاج 10 جولات على الأقل للاختبار");
    return;
  }

  // نبدأ من الجولة رقم 10 (عشان يكون في بيانات كافية للتدريب)
  const minTraining = 10;

  let top1Hits = 0;    // هل العنصر الفعلي هو الأول في التوقع؟
  let top5Hits = 0;    // هل العنصر الفعلي داخل الـ 5 (3 خضار + 2 لحوم)؟
  let vegHits = 0;     // هل العنصر الفعلي كان من الخضار المتوقعة؟
  let meatHits = 0;    // هل العنصر الفعلي كان من اللحوم المتوقعة؟
  let total = 0;

  const details: Array<{
    round: number;
    actual: string;
    predictedTop1: string;
    top5: string[];
    hit: boolean;
    top1Hit: boolean;
  }> = [];

  for (let i = minTraining; i < rounds.length; i++) {
    const trainingData = rounds.slice(0, i);
    const actualRound = rounds[i];
    const actual = actualRound.itemSlug;

    try {
      const top5 = generateTop5Prediction({ rounds: trainingData });
      const all5 = [...top5.vegetables, ...top5.meats];

      // هل العنصر الفعلي داخل الـ 5؟
      const isInTop5 = all5.some((item) => item.slug === actual);
      
      // هل العنصر الفعلي هو الأول في التوقع (من كل العناصر)؟
      // نستخدم generateTop5Prediction لكن ما فيه "الأول" المطلق. 
      // بدنا نحسبها عن طريق تشغيل الـ ensemble الكامل
      // بس حالياً بنعتمد على الترتيب داخل الـ 5.

      if (isInTop5) top5Hits++;

      // هل العنصر الفعلي كان من الخضار المتوقعة؟
      if (top5.vegetables.some(v => v.slug === actual)) vegHits++;
      
      // هل العنصر الفعلي كان من اللحوم المتوقعة؟
      if (top5.meats.some(m => m.slug === actual)) meatHits++;

      // نعتبر "Top 1" هو أول عنصر في الـ vegetables أو meats (حسب تصنيفه)
      const actualItem = ITEMS_BY_SLUG[actual];
      const isVegetable = actualItem.category === "vegetable";
      
      const firstPrediction = isVegetable 
        ? top5.vegetables[0]?.slug 
        : top5.meats[0]?.slug;

      if (firstPrediction === actual) top1Hits++;

      details.push({
        round: actualRound.roundNumber,
        actual: ITEMS_BY_SLUG[actual].nameAr,
        predictedTop1: firstPrediction ? ITEMS_BY_SLUG[firstPrediction].nameAr : "—",
        top5: all5.map(a => ITEMS_BY_SLUG[a.slug].nameAr),
        hit: isInTop5,
        top1Hit: firstPrediction === actual,
      });

      total++;
    } catch (err) {
      console.error(`خطأ في الجولة #${actualRound.roundNumber}:`, err);
    }
  }

  // ===== التقرير =====
  console.log("=".repeat(70));
  console.log("📊 تقرير أداء التوقعات (Top 5: 3 خضار + 2 لحوم)");
  console.log("=".repeat(70));
  console.log(`   إجمالي الجولات المختبرة: ${total}`);
  console.log("");
  console.log(`   🎯 Top 1 Accuracy (أول توقع من نفس التصنيف): ${top1Hits} / ${total} (${((top1Hits / total) * 100).toFixed(2)}%)`);
  console.log(`   🏆 Top 5 Accuracy (العنصر الفعلي داخل الـ 5): ${top5Hits} / ${total} (${((top5Hits / total) * 100).toFixed(2)}%)`);
  console.log("");
  console.log(`   🥬 إصابة الخضار: ${vegHits} (${((vegHits / total) * 100).toFixed(2)}%)`);
  console.log(`   🥩 إصابة اللحوم: ${meatHits} (${((meatHits / total) * 100).toFixed(2)}%)`);
  console.log("");

  // تفاصيل آخر 20 جولة
  console.log("=".repeat(70));
  console.log("📋 تفاصيل آخر 20 جولة:");
  console.log("=".repeat(70));
  console.log("Round  Actual       Predicted#1     Top5 Hit?");
  console.log("-".repeat(70));
  
  const last20 = details.slice(-20);
  for (const d of last20) {
    console.log(
      `  #${d.round.toString().padStart(3)}  ${d.actual.padEnd(12)} ${d.predictedTop1.padEnd(15)} ${d.hit ? "✅" : "❌"}`
    );
  }

  console.log("");
  console.log("=".repeat(70));
  console.log("🔍 التحليل:");
  console.log("=".repeat(70));
  
  const hitRate = (top5Hits / total) * 100;
  if (hitRate >= 80) {
    console.log("   ✅ أداء ممتاز — الـ 5 توقعات تغطي معظم النتائج");
  } else if (hitRate >= 60) {
    console.log("   👍 أداء جيد — لكن ممكن يتحسن");
  } else if (hitRate >= 40) {
    console.log("   ⚠️  أداء متوسط — يحتاج تحسين");
  } else {
    console.log("   ❌ أداء ضعيف — اللعبة قد تكون عشوائية أو الأوزان تحتاج تعديل");
  }

  console.log("");
  console.log("💡 التوصيات:");
  if (hitRate < 60) {
    console.log("   • جرب زيادة عدد الخضار/اللحوم المتوقعة (مثلاً 4+3)");
    console.log("   • راجع أوزان النماذج (Historical vs Recent)");
    console.log("   • تأكد إن البيانات كافية (30+ جولة)");
  }
  if (top1Hits === 0 && total > 20) {
    console.log("   • Top 1 ضعيف جداً — جرب تعديل Softmax temperature");
  }
}

testTop5Backtest().catch((err) => {
  console.error("❌ فشل:", err);
  process.exit(1);
});