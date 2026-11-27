"use client";

/**
 * تنزيل نص كملف
 */
export function downloadTextFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * تنزيل CSV
 */
export function downloadCsv(content: string, filename: string) {
  downloadTextFile(content, filename, "text/csv;charset=utf-8");
}

/**
 * تنزيل JSON
 */
export function downloadJson(data: unknown, filename: string) {
  const content = JSON.stringify(data, null, 2);
  downloadTextFile(content, filename, "application/json");
}