import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

// 9 جولات تجريبية — مزيج متنوع عشان نشوف تحليل حقيقي
const testRounds = [
  "corn",    // جولة 2
  "rooster", // جولة 3
  "tomato",  // جولة 4
  "corn",    // جولة 5
  "fish",    // جولة 6
  "rooster", // جولة 7
  "pepper",  // جولة 8
  "corn",    // جولة 9
  "sheep",   // جولة 10
];

async function seedTestRounds() {
  console.log("🔄 إدخال 9 جولات تجريبية...\n");

  // حذف الجولات التجريبية القديمة (فقط اللي بعد الجولة 1)
  // (احتفظ بالجولة 1 الأصلية اللي سجلناها من UI)
  await sql`DELETE FROM rounds WHERE round_number > 1`;

  for (let i = 0; i < testRounds.length; i++) {
    const itemSlug = testRounds[i];
    const roundNumber = i + 2;

    await sql`
      INSERT INTO rounds (round_number, item_slug, notes)
      VALUES (${roundNumber}, ${itemSlug}, 'اختبار')
    `;

    console.log(`   ✅ الجولة #${roundNumber} → ${itemSlug}`);
  }

  console.log("\n✅ تم إدخال 9 جولات تجريبية بنجاح");

  // ملخص
  const total = await sql`SELECT COUNT(*)::int as count FROM rounds`;
  console.log(`📊 إجمالي الجولات الآن: ${total[0].count}`);
}

seedTestRounds().catch((err) => {
  console.error("❌ فشل:", err);
  process.exit(1);
});