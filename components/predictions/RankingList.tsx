import { ITEMS_BY_SLUG } from "@/config/items";
import type { RankedItem } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { Trophy } from "lucide-react";

export interface RankingListProps {
  rankedItems: RankedItem[];
}

export function RankingList({ rankedItems }: RankingListProps) {
  const maxProb = Math.max(...rankedItems.map((r) => r.probability), 0.01);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-warning" />
          الترتيب الكامل حسب الاحتمال
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {rankedItems.map((item) => {
            const gameItem = ITEMS_BY_SLUG[item.slug];
            const isTop = item.rank === 1;
            const width = (item.probability / maxProb) * 100;

            return (
              <div
                key={item.slug}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-xl transition-colors",
                  isTop
                    ? "bg-primary/5 border border-primary/20"
                    : "bg-white/[0.02] border border-white/5"
                )}
              >
                {/* Rank */}
                <div
                  className={cn(
                    "flex items-center justify-center w-8 h-8 rounded-lg shrink-0",
                    "text-sm font-bold",
                    item.rank === 1 && "bg-warning/20 text-warning",
                    item.rank === 2 && "bg-slate-400/20 text-slate-300",
                    item.rank === 3 && "bg-orange-600/20 text-orange-400",
                    item.rank > 3 && "bg-white/5 text-text-secondary"
                  )}
                >
                  {item.rank}
                </div>

                {/* Emoji */}
                <span className="text-2xl shrink-0">{gameItem.emoji}</span>

                {/* Name + Bar */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-bold text-text-primary">
                      {gameItem.nameAr}
                    </span>
                    <span
                      className="text-sm font-bold"
                      style={{ color: gameItem.color }}
                    >
                      {(item.probability * 100).toFixed(2)}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${width}%`,
                        backgroundColor: gameItem.color,
                      }}
                    />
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