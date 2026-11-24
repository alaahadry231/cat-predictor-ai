import { ITEMS_BY_SLUG } from "@/config/items";
import type { ItemGap } from "@/lib/analytics/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Clock } from "lucide-react";

export function GapList({ gaps }: { gaps: ItemGap[] }) {
  // ترتيب حسب currentGap (الأعلى أولاً)
  const sorted = [...gaps].sort((a, b) => b.currentGap - a.currentGap);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-secondary" />
          الفواصل الزمنية
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {sorted.map((g) => {
            const item = ITEMS_BY_SLUG[g.slug];
            const isOverdue =
              g.averageGap !== null && g.currentGap > g.averageGap * 1.5;
            const isRecent = g.currentGap === 0;

            return (
              <div
                key={g.slug}
                className="flex items-center gap-3 p-2 rounded-lg bg-white/[0.02]"
              >
                <span className="text-lg">{item.emoji}</span>
                <span className="text-sm font-bold text-text-primary flex-1">
                  {item.nameAr}
                </span>

                <div className="flex items-center gap-3 text-xs">
                  <div className="text-left">
                    <p className="text-text-secondary">حالي</p>
                    <p className="font-bold text-text-primary">
                      {g.currentGap}
                    </p>
                  </div>
                  <div className="text-left">
                    <p className="text-text-secondary">متوسط</p>
                    <p className="font-bold text-text-primary">
                      {g.averageGap !== null ? g.averageGap.toFixed(1) : "—"}
                    </p>
                  </div>
                  <div className="w-20 text-center">
                    {isRecent ? (
                      <Badge variant="success">حديث</Badge>
                    ) : isOverdue ? (
                      <Badge variant="warning">متأخر</Badge>
                    ) : g.averageGap !== null ? (
                      <Badge variant="neutral">عادي</Badge>
                    ) : (
                      <Badge variant="neutral">—</Badge>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}