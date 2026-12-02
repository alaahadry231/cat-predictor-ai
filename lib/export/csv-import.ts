import { isValidItemSlug } from "@/config/items";
import type { ItemSlug } from "@/config/items";

export interface CsvRoundRow {
  roundNumber: number;
  itemSlug: ItemSlug;
  notes: string | null;
  createdAt: string | null;
}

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
  
  // 🔥 نكتشف نوع الملف
  const isSmartBettorFormat = headers.some(h => h.toLowerCase().includes("symbol_id")) && headers.some(h => h.toLowerCase().includes("created_at"));

  const rows: CsvRoundRow[] = [];
  const errors: string[] = [];

  if (isSmartBettorFormat) {
    // ✅ معالجة ملف Smart Bettor
    const idIndex = headers.findIndex(h => h.toLowerCase() === "id");
    const symbolIndex = headers.findIndex(h => h.toLowerCase() === "symbol_id");
    const dateIndex = headers.findIndex(h => h.toLowerCase() === "created_at");

    if (symbolIndex === -1 || dateIndex === -1) {
      return { success: false, error: "الملف لا يحتوي على الأعمدة المطلوبة (symbol_id, created_at)" };
    }

    for (let i = 1; i < lines.length; i++) {
      const cols = splitCsvLine(lines[i]);
      if (cols.length < 2) {
        errors.push(`السطر ${i + 1}: عدد أعمدة غير كافٍ`);
        continue;
      }

      const roundNumberStr = idIndex !== -1 ? cols[idIndex] : String(i);
      const slugStr = cols[symbolIndex];
      const dateStr = cols[dateIndex];

      const roundNumber = parseInt(roundNumberStr, 10);
      if (isNaN(roundNumber) || roundNumber <= 0) {
        errors.push(`السطر ${i + 1}: رقم جولة غير صالح (${roundNumberStr})`);
        continue;
      }

      if (!isValidItemSlug(slugStr)) {
        errors.push(`السطر ${i + 1}: عنصر غير معروف (${slugStr})`);
        continue;
      }

      rows.push({
        roundNumber,
        itemSlug: slugStr as ItemSlug,
        notes: null,
        createdAt: dateStr || null,
      });
    }
  } else {
    // ✅ معالجة الملف العادي (اللي صدّرناه سابقاً)
    const roundIndex = headers.findIndex(h => h.includes("رقم الجولة") || h.toLowerCase().includes("round_number"));
    const nameIndex = headers.findIndex(h => h.includes("العنصر") || h.toLowerCase().includes("item"));
    const slugIndex = headers.findIndex(h => h.includes("المعرف") || h.toLowerCase().includes("slug"));
    const notesIndex = headers.findIndex(h => h.includes("الملاحظات") || h.toLowerCase().includes("notes"));
    const dateIndex = headers.findIndex(h => h.includes("التاريخ") || h.toLowerCase().includes("date"));

    // التحقق من وجود الأعمدة الأساسية
    if (roundIndex === -1) {
      return { success: false, error: "لم يتم العثور على عمود 'رقم الجولة'. تأكد من أن الملف بالصيغة الصحيحة." };
    }
    if (slugIndex === -1 && nameIndex === -1) {
      return { success: false, error: "لم يتم العثور على عمود 'العنصر' أو 'المعرف'." };
    }

    const arabicToSlug: Record<string, ItemSlug> = {
      "الديك": "rooster",
      "الذرة": "corn",
      "الطماطم": "tomato",
      "الكنبري": "shrimp",
      "الخاروف": "sheep",
      "الجزر": "carrot",
      "السمك": "fish",
      "الفلفل": "pepper",
    };

    for (let i = 1; i < lines.length; i++) {
      const cols = splitCsvLine(lines[i]);
      if (cols.length < 2) {
        errors.push(`السطر ${i + 1}: عدد أعمدة غير كافٍ`);
        continue;
      }

      const roundNumberStr = cols[roundIndex];
      const slugStr = slugIndex !== -1 ? cols[slugIndex] : "";
      const nameStr = nameIndex !== -1 ? cols[nameIndex] : "";
      const notes = notesIndex !== -1 ? cols[notesIndex] : null;
      const dateStr = dateIndex !== -1 ? cols[dateIndex] : null;

      const roundNumber = parseInt(roundNumberStr, 10);
      if (isNaN(roundNumber) || roundNumber <= 0) {
        errors.push(`السطر ${i + 1}: رقم جولة غير صالح (${roundNumberStr})`);
        continue;
      }

      let slug: ItemSlug | null = null;

      if (slugStr && isValidItemSlug(slugStr)) {
        slug = slugStr as ItemSlug;
      } else if (nameStr && arabicToSlug[nameStr]) {
        slug = arabicToSlug[nameStr];
      }

      if (!slug) {
        errors.push(`السطر ${i + 1}: عنصر غير معروف (${nameStr || slugStr})`);
        continue;
      }

      rows.push({
        roundNumber,
        itemSlug: slug,
        notes: notes || null,
        createdAt: dateStr,
      });
    }
  }

  if (rows.length === 0) {
    return { success: false, error: "لا توجد صفوف صالحة في الملف" };
  }

  return { success: true, rows, errors };
}