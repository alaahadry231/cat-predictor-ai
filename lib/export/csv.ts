import { ITEMS_BY_SLUG } from "@/config/items";
import type { Round } from "@/types";

/**
 * تحويل سجل الجولات لـ CSV
 */
export function roundsToCsv(rounds: Round[]): string {
  const headers = [
    "رقم الجولة",
    "العنصر",
    "المعرف",
    "الملاحظات",
    "التاريخ",
  ];

  const rows = rounds.map((r) => {
    const item = ITEMS_BY_SLUG[r.itemSlug];
    return [
      r.roundNumber,
      item?.nameAr ?? r.itemSlug,
      r.itemSlug,
      r.notes ?? "",
      new Date(r.createdAt).toLocaleString("ar"),
    ];
  });

  const escape = (v: string | number) => {
    const s = String(v);
    if (s.includes(",") || s.includes('"') || s.includes("\n")) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const lines = [
    headers.map(escape).join(","),
    ...rows.map((row) => row.map(escape).join(",")),
  ];

  return "\uFEFF" + lines.join("\n"); // BOM لدعم UTF-8 في Excel
}