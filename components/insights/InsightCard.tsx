import { type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";

export interface InsightCardProps {
  icon: LucideIcon;
  title: string;
  content: string;
  variant?: "info" | "success" | "warning" | "danger";
}

const variantClasses = {
  info: "border-secondary/30 bg-secondary/5",
  success: "border-success/30 bg-success/5",
  warning: "border-warning/30 bg-warning/5",
  danger: "border-danger/30 bg-danger/5",
};

const iconColors = {
  info: "text-secondary",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
};

export function InsightCard({
  icon: Icon,
  title,
  content,
  variant = "info",
}: InsightCardProps) {
  return (
    <Card className={variantClasses[variant]}>
      <CardContent className="p-4 flex gap-3">
        <div className="shrink-0 mt-0.5">
          <Icon className={`h-5 w-5 ${iconColors[variant]}`} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-text-primary mb-1">{title}</p>
          <p className="text-xs text-text-secondary leading-relaxed">{content}</p>
        </div>
      </CardContent>
    </Card>
  );
}