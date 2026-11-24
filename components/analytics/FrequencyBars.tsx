import { ITEMS_BY_SLUG } from "@/config/items";
import type { ItemFrequency } from "@/lib/analytics/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { BarChart3 } from "lucide-react";

export function FrequencyBars({ frequency }: { frequency: ItemFrequency[] }) {
  const maxCount = Math.max(...frequency.map((f) => f.count), 1);
  const total = frequency.reduce((s, f) => s + f.count, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          تكرار العناصر
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {frequency.map((f) => {
            const item = ITEMS_BY_SLUG[f.slug];
            return (
              <div key={f.slug} className="flex items-center gap-3">
                <span className="text-xl w-8 shrink-0">{item.emoji}</span>
                <div className="flex-1">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-text-secondary font-medium">
                      {item.nameAr}
                    </span>
                    <span className="text-text-primary font-bold">
                      {f.count} ({(f.percentage).toFixed(1)}%)
                    </span>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${(f.count / maxCount) * 100}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-text-secondary mt-4 text-center">
          إجمالي الجولات: {total}
        </p>
      </CardContent>
    </Card>
  );
}