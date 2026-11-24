import { type LucideIcon } from "lucide-react";
import { Card } from "./Card";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  /** لون الأيقونة (hex أو tailwind class) */
  iconColor?: string;
  /** نص فرعي اختياري (مثلاً "آخر تحديث") */
  hint?: string;
  /** لون التدرج للبطاقة */
  accent?: "primary" | "secondary" | "success" | "warning" | "danger";
  className?: string;
}

const accentClasses: Record<NonNullable<StatCardProps["accent"]>, string> = {
  primary: "from-primary/10 to-transparent border-primary/20",
  secondary: "from-secondary/10 to-transparent border-secondary/20",
  success: "from-success/10 to-transparent border-success/20",
  warning: "from-warning/10 to-transparent border-warning/20",
  danger: "from-danger/10 to-transparent border-danger/20",
};

export function StatCard({
  title,
  value,
  icon: Icon,
  iconColor,
  hint,
  accent = "primary",
  className,
}: StatCardProps) {
  return (
    <Card
      className={cn(
        "relative overflow-hidden bg-gradient-to-bl p-5",
        accentClasses[accent],
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm text-text-secondary">{title}</p>
          <p className="text-3xl font-bold text-text-primary tracking-tight">
            {value}
          </p>
          {hint && (
            <p className="text-xs text-text-secondary/80">{hint}</p>
          )}
        </div>
        <div
          className="rounded-xl p-2.5 bg-white/5"
          style={iconColor ? { color: iconColor } : undefined}
        >
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </Card>
  );
}