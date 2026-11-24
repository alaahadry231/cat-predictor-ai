import { ITEMS_BY_SLUG } from "@/config/items";
import type { ItemTrend } from "@/lib/analytics/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { TrendingUp, TrendingDown, Minus, HelpCircle } from "lucide-react";

const trendConfig = {
  rising: {
    label: "صاعد",
    variant: "success" as const,
    icon: TrendingUp,
    color: "text-success",
  },
  falling: {
    label: "هابط",
    variant: "danger" as const,
    icon: TrendingDown,
    color: "text-danger",
  },
  stable: {
    label: "مستقر",
    variant: "neutral" as const,
    icon: Minus,
    color: "text-text-secondary",
  },
  insufficient: {
    label: "بيانات غير كافية",
    variant: "neutral" as const,
    icon: HelpCircle,
    color: "text-text-secondary",
  },
};

export function TrendList({ trends }: { trends: ItemTrend[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-accent" />
          الاتجاهات
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {trends.map((t) => {
            const item = ITEMS_BY_SLUG[t.slug];
            const cfg = trendConfig[t.direction];
            const Icon = cfg.icon;

            return (
              <div
                key={t.slug}
                className="flex items-center gap-3 p-2 rounded-lg bg-white/[0.02]"
              >
                <span className="text-lg">{item.emoji}</span>
                <span className="text-sm font-bold text-text-primary flex-1">
                  {item.nameAr}
                </span>
                <div className="flex items-center gap-2 text-xs text-text-secondary">
                  <span>{t.overallRate.toFixed(1)}%</span>
                  <span>→</span>
                  <span>{t.recentRate.toFixed(1)}%</span>
                </div>
                <Badge variant={cfg.variant} className="min-w-[80px] justify-center">
                  <Icon className="h-3 w-3" />
                  {cfg.label}
                </Badge>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}