import { ITEMS_BY_SLUG } from "@/config/items";
import type { ItemSlug } from "@/config/items";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { History } from "lucide-react";
import { formatDateAr } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface RecentRound {
  roundNumber: number;
  itemSlug: ItemSlug;
  createdAt: string;
}

export function RecentRoundsMini({ rounds }: { rounds: RecentRound[] }) {
  // نأخذ آخر 20 جولة فقط
  const recent = [...rounds].sort((a, b) => b.roundNumber - a.roundNumber).slice(0, 20);

  if (recent.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <History className="h-4 w-4 text-secondary" />
            آخر الجولات
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-text-secondary text-center py-4">
            لا توجد جولات مسجلة
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <History className="h-4 w-4 text-secondary" />
          آخر {recent.length} جولة
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="max-h-[400px] overflow-y-auto">
          {recent.map((round, idx) => {
            const item = ITEMS_BY_SLUG[round.itemSlug];
            const isLatest = idx === 0; // أحدث جولة

            return (
              <div
                key={round.roundNumber}
                className={cn(
                  "flex items-center justify-between px-4 py-2 border-b border-white/5 last:border-0",
                  isLatest ? "bg-success/10 border-r-2 border-r-success" : "hover:bg-white/[0.02]"
                )}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className={cn(
                    "text-xs font-bold w-12 shrink-0",
                    isLatest ? "text-success" : "text-text-secondary"
                  )}>
                    #{round.roundNumber}
                  </span>
                  <span className="text-xl shrink-0">{item.emoji}</span>
                  <span className={cn(
                    "text-sm font-bold truncate",
                    isLatest ? "text-success" : "text-text-primary"
                  )}>
                    {item.nameAr}
                  </span>
                </div>
                <span className="text-[10px] text-text-secondary shrink-0">
                  {formatDateAr(round.createdAt).split("،")[1]?.trim() || ""}
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}