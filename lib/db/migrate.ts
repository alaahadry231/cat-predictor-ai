import { neon } from "@neondatabase/serverless";
import { readFileSync } from "fs";
import { join } from "path";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("❌ DATABASE_URL غير موجود");
  process.exit(1);
}

const sql = neon(databaseUrl);

/**
 * تقسيم SQL بذكاء يحترم:
 * - التعليقات (--)
 * - function bodies ($$ ... $$)
 * - strings ('...')
 */
function splitSqlStatements(content: string): string[] {
  const statements: string[] = [];
  let current = "";
  let inDollarQuote = false;
  let inSingleQuote = false;
  let inLineComment = false;

  for (let i = 0; i < content.length; i++) {
    const char = content[i];
    const nextChar = content[i + 1];

    // تعليق سطر --
    if (!inDollarQuote && !inSingleQuote && char === "-" && nextChar === "-") {
      inLineComment = true;
      continue;
    }

    // نهاية تعليق السطر
    if (inLineComment) {
      if (char === "\n") {
        inLineComment = false;
        current += char;
      }
      continue;
    }

    // تبديل $$ 
    if (!inSingleQuote && char === "$" && nextChar === "$") {
      inDollarQuote = !inDollarQuote;
      current += "$$";
      i++;
      continue;
    }

    // toggle single quote
    if (!inDollarQuote && char === "'") {
      inSingleQuote = !inSingleQuote;
      current += char;
      continue;
    }

    // نهاية statement
    if (!inDollarQuote && !inSingleQuote && char === ";") {
      const stmt = current.trim();
      if (stmt.length > 0) statements.push(stmt);
      current = "";
      continue;
    }

    current += char;
  }

  const remaining = current.trim();
  if (remaining.length > 0) statements.push(remaining);

  return statements;
}

async function runFile(path: string, label: string) {
  console.log(`\n🔄 تشغيل ${label}...`);
  const content = readFileSync(path, "utf-8");
  const statements = splitSqlStatements(content);

  console.log(`   عدد statements: ${statements.length}`);

  for (let i = 0; i < statements.length; i++) {
    const stmt = statements[i];
    const preview = stmt.slice(0, 80).replace(/\n/g, " ");
    try {
      await sql.query(stmt);
      console.log(`   ✅ [${i + 1}/${statements.length}] ${preview}...`);
    } catch (err) {
      console.error(`\n❌ خطأ في statement #${i + 1}:`);
      console.error("--- الكود الكامل ---");
      console.error(stmt);
      console.error("--- الخطأ ---");
      console.error(err);
      process.exit(1);
    }
  }

  console.log(`✅ ${label} اكتمل`);
}

async function migrate() {
  await runFile(join(process.cwd(), "lib", "db", "schema.sql"), "Schema");
  await runFile(join(process.cwd(), "lib", "db", "seed.sql"), "Seed");

  const items = await sql`SELECT slug, name_ar FROM game_items ORDER BY sort_order`;
  console.log(`\n✅ عدد العناصر في قاعدة البيانات: ${items.length}`);
  items.forEach((i) => console.log(`   - ${i.slug} → ${i.name_ar}`));
}

migrate().catch((err) => {
  console.error("❌ فشل عام:", err);
  process.exit(1);
});