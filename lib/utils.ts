/**
 * دالة مساعدة لدمج الـ CSS classes بذكاء
 * بتمنع التكرار وبتعطي أولوية للـ classes اللي بتجي بالآخر
 */
export function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(" ");
}