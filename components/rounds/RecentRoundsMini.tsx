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
  // نأخذ آخر 30 جولة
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
        <CardTitle className="flex items-center gap-2 text-base">
          <History className="h-4 w-4 text-secondary" />
          آخر {recent.length} جولة
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* شبكة المربعات - مثل الصورة */}
        <div className="grid grid-cols-8 sm:grid-cols-10 gap-2">
          {recent.map((round, index) => {
            const item = ITEMS_BY_SLUG[round.itemSlug];
            
            // 🔥 التعديل هنا: الخانة رقم 9 (index 8) تكون خضراء دائماً
            const isNinthPosition = index === 8; 

            return (
              <div
                key={round.roundNumber}
                title={`الجولة #${round.roundNumber} — ${item.nameAr}`}
                className={cn(
                  "aspect-square rounded-lg flex items-center justify-center text-2xl border transition-all hover:scale-110 cursor-default",
                  isNinthPosition
                    ? "bg-success/20 border-success shadow-[0_0_10px_rgba(34,197,94,0.3)]"
                    : "bg-white/[0.03] border-white/10 hover:border-white/30"
                )}
              >
                {item.emoji}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}