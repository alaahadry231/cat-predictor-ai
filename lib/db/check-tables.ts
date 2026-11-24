import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

async function checkTables() {
  const tables = await sql`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public'
    ORDER BY table_name
  `;
  
  if (tables.length === 0) {
    console.log("📭 قاعدة البيانات فاضية تماماً — ما في جداول");
  } else {
    console.log(`📋 عدد الجداول: ${tables.length}`);
    tables.forEach((t) => console.log(`   - ${t.table_name}`));
  }
}

checkTables().catch(console.error);