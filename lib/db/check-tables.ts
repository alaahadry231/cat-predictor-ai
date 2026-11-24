import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

async function checkData() {
  console.log("📊 حالة قاعدة البيانات\n");

  // العناصر
  const items = await sql`SELECT slug, name_ar FROM game_items ORDER BY sort_order`;
  console.log(`🎮 العناصر (${items.length}):`);
  items.forEach((i) => console.log(`   - ${i.slug} → ${i.name_ar}`));
  console.log("");

  // الجولات
  const rounds = await sql`
    SELECT round_number, item_slug, notes, created_at 
    FROM rounds 
    ORDER BY round_number DESC
    LIMIT 10
  `;
  console.log(`📋 الجولات (آخر ${rounds.length}):`);
  if (rounds.length === 0) {
    console.log("   (لا توجد جولات بعد)");
  } else {
    rounds.forEach((r) => {
      console.log(
        `   #${r.round_number} → ${r.item_slug}${r.notes ? ` (${r.notes})` : ""}`
      );
    });
  }
  console.log("");

  // التوقعات
  const predictions = await sql`SELECT COUNT(*)::int as count FROM predictions`;
  console.log(`🔮 التوقعات: ${predictions[0].count}`);

  // الإعدادات
  const settings = await sql`SELECT setting_key, setting_value FROM app_settings`;
  console.log(`⚙️  الإعدادات (${settings.length}):`);
  settings.forEach((s) =>
    console.log(`   - ${s.setting_key}: ${JSON.stringify(s.setting_value)}`)
  );
}

checkData().catch(console.error);