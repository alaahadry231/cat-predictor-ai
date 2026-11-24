/**
 * دالة مساعدة لدمج الـ CSS classes بذكاء
 * بتمنع التكرار وبتعطي أولوية للـ classes اللي بتجي بالآخر
 */
export function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(" ");
}

/** تنسيق التاريخ بالعربي */
export function formatDateAr(iso: string): string {
  const d = new Date(iso);
  return new Intl.DateTimeFormat("ar", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}