import { isValidItemSlug } from "@/config/items";
import type { ItemSlug } from "@/config/items";

export interface CsvRoundRow {
  roundNumber: number;
  itemSlug: ItemSlug;
  notes: string | null;
  createdAt: string | null;
}

/**
 * تحليل CSV بسيط (بدون مكتبات)
 * يتوقع الأعمدة: رقم الجولة، العنصر، المعرف، الملاحظات، التاريخ
 */
export function parseCsvRounds(text: string):
  | { success: true; rows: CsvRoundRow[]; errors: string[] }
  | { success: false; error: string } {
  // إزالة BOM
  const clean = text.replace(/^\uFEFF/, "");
  const lines = clean.split(/\r?\n/).filter((l) => l.trim().length > 0);

  if (lines.length < 2) {
    return { success: false, error: "ملف CSV فاضي أو بدون بيانات" };
  }

  // دالة تقسيم تحترم الأقواس
  function splitCsvLine(line: string): string[] {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const next = line[i + 1];

      if (char === '"' && inQuotes && next === '"') {
        current += '"';
        i++;
        continue;
      }
      if (char === '"') {
        inQuotes = !inQuotes;
        continue;
      }
      if (char === "," && !inQuotes) {
        result.push(current.trim());
        current = "";
        continue;
      }
      current += char;
    }
    result.push(current.trim());
    return result;
  }

  const headers = splitCsvLine(lines[0]);
  if (headers.length < 2) {
    return { success: false, error: "الهيدرز غير صالحة" };
  }

  const rows: CsvRoundRow[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    if (cols.length < 2) {
      errors.push(`السطر ${i + 1}: عدد أعمدة غير كافٍ`);
      continue;
    }

    const roundNumberStr = cols[0];
    const slugStr = cols[2] || ""; // المعرف (العمود 3)
    const notes = cols[3] || null;

    const roundNumber = parseInt(roundNumberStr, 10);
    if (isNaN(roundNumber) || roundNumber <= 0) {
      errors.push(`السطر ${i + 1}: رقم جولة غير صالح (${roundNumberStr})`);
      continue;
    }

    // المعرف ممكن يكون بالإنجليزي (rooster) أو بالعربي (الديك)
    let slug: ItemSlug | null = null;

    if (slugStr && isValidItemSlug(slugStr)) {
      slug = slugStr as ItemSlug;
    } else {
      // محاولة مطابقة الاسم العربي
      const arabicToSlug: Record<string, ItemSlug> = {
        الديك: "rooster",
        الذرة: "corn",
        الطماطم: "tomato",
        الكنبري: "shrimp",
        الخاروف: "sheep",
        الجزر: "carrot",
        السمك: "fish",
        الفلفل: "pepper",
      };
      const arabicName = cols[1] || "";
      if (arabicToSlug[arabicName]) {
        slug = arabicToSlug[arabicName];
      }
    }

    if (!slug) {
      errors.push(`السطر ${i + 1}: عنصر غير معروف (${cols[1] || slugStr})`);
      continue;
    }

    rows.push({
      roundNumber,
      itemSlug: slug,
      notes: notes || null,
      createdAt: null, // نستخدم الآن الحالي عند الاستيراد
    });
  }

  if (rows.length === 0) {
    return { success: false, error: "لا توجد صفوف صالحة في الملف" };
  }

  return { success: true, rows, errors };
}