"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db/connection";
import { ITEMS_BY_SLUG } from "@/config/items";
import type { ItemSlug } from "@/config/items";
import type { ParsedBackup } from "@/lib/export/import-validation";

export interface ImportResult {
  success: boolean;
  imported: number;
  skipped: number;
  errors: string[];
}

/**
 * استيراد جولات من ملف backup
 * - يتخطى الجولات المكررة (نفس round_number)
 * - يعيد تقرير مفصل
 */
export async function importRoundsAction(
  backup: ParsedBackup
): Promise<ImportResult> {
  const errors: string[] = [];
  let imported = 0;
  let skipped = 0;

  try {
    // جلب أرقام الجولات الحالية
    const existing = await sql`SELECT round_number FROM rounds`;
    const existingNumbers = new Set(
      (existing as { round_number: number }[]).map((r) => r.round_number)
    );

    for (const r of backup.rounds) {
      // تحقق من العنصر
      if (!ITEMS_BY_SLUG[r.itemSlug as ItemSlug]) {
        errors.push(`جولة #${r.roundNumber}: عنصر غير معروف (${r.itemSlug})`);
        skipped++;
        continue;
      }

      // تخطي المكرر
      if (existingNumbers.has(r.roundNumber)) {
        skipped++;
        continue;
      }

      try {
        await sql`
          INSERT INTO rounds (round_number, item_slug, notes, created_at)
          VALUES (
            ${r.roundNumber},
            ${r.itemSlug},
            ${r.notes ?? null},
            ${r.createdAt}
          )
        `;
        imported++;
        existingNumbers.add(r.roundNumber);
      } catch (err) {
        errors.push(`جولة #${r.roundNumber}: ${(err as Error).message}`);
        skipped++;
      }
    }

    revalidatePath("/rounds");
    revalidatePath("/dashboard");
    revalidatePath("/analytics");

    return { success: true, imported, skipped, errors };
  } catch (err) {
    return {
      success: false,
      imported,
      skipped,
      errors: [...errors, (err as Error).message],
    };
  }
}

import type { CsvRoundRow } from "@/lib/export/csv-import";

export interface CsvImportResult {
  success: boolean;
  imported: number;
  skipped: number;
  errors: string[];
}

/**
 * استيراد جولات من CSV
 * - يتخطى المكرر
 * - يحفظ الوقت الحالي للجولات المستوردة
 */
export async function importRoundsFromCsvAction(
  rows: CsvRoundRow[]
): Promise<CsvImportResult> {
  const errors: string[] = [];
  let imported = 0;
  let skipped = 0;

  try {
    const existing = await sql`SELECT round_number FROM rounds`;
    const existingNumbers = new Set(
      (existing as { round_number: number }[]).map((r) => r.round_number)
    );

    for (const r of rows) {
      if (existingNumbers.has(r.roundNumber)) {
        skipped++;
        continue;
      }

      try {
        await sql`
          INSERT INTO rounds (round_number, item_slug, notes, created_at)
          VALUES (
            ${r.roundNumber},
            ${r.itemSlug},
            ${r.notes ?? null},
            ${r.createdAt ?? new Date().toISOString()}
          )
        `;
        imported++;
        existingNumbers.add(r.roundNumber);
      } catch (err) {
        errors.push(`جولة #${r.roundNumber}: ${(err as Error).message}`);
        skipped++;
      }
    }

    revalidatePath("/rounds");
    revalidatePath("/dashboard");
    revalidatePath("/analytics");

    return { success: true, imported, skipped, errors };
  } catch (err) {
    return {
      success: false,
      imported,
      skipped,
      errors: [...errors, (err as Error).message],
    };
  }
}