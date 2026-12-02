import { ITEMS_BY_SLUG } from "@/config/items";
import type { ItemSlug } from "@/config/items";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { History } from "lucide-react";
import { cn } from "@/lib/utils";

interface RecentRound {
  roundNumber: number;
  itemSlug: ItemSlug;
  createdAt: string;
}

export function RecentRoundsMini({ rounds }: { rounds: RecentRound[] }) {
  const recent = [...rounds].sort((a, b) => b.roundNumber - a.roundNumber).slice(0, 30);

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
        <CardTitle className="flex items-center gap-2 text-sm">
          <History className="h-4 w-4 text-secondary" />
          آخر {recent.length} جولة
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* شبكة مربعات بحجم ثابت صغير */}
        <div className="flex flex-wrap gap-1.5">
          {recent.map((round, index) => {
            const item = ITEMS_BY_SLUG[round.itemSlug];
            const isNinthPosition = index === 8; 

            return (
              <div
                key={round.roundNumber}
                title={`الجولة #${round.roundNumber} — ${item.nameAr}`}
                className={cn(
                  "w-8 h-8 rounded flex items-center justify-center border transition-all hover:scale-110 cursor-default shrink-0",
                  isNinthPosition
                    ? "bg-success/20 border-success shadow-[0_0_8px_rgba(34,197,94,0.3)]"
                    : "bg-white/[0.03] border-white/10 hover:border-white/30"
                )}
              >
                <span className="text-base leading-none">{item.emoji}</span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}