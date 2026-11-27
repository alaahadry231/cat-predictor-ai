"use client";

import { useEffect } from "react"; // إضافة useEffect
import { ITEMS_BY_SLUG, type ItemSlug } from "@/config/items";
import { generateTop5Prediction } from "@/lib/prediction/ensemble";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ListChecks } from "lucide-react";

export function Top5Panel({
  allRounds,
  targetRound,
}: {
  allRounds: Array<{ roundNumber: number; itemSlug: ItemSlug }>;
  targetRound: number;
}) {
  // حفظ التوقعات في localStorage عند كل تغيير
  useEffect(() => {
    if (allRounds.length >= 2) {
      const top5 = generateTop5Prediction({ rounds: allRounds });
      const all = [...top5.vegetables, ...top5.meats];
      localStorage.setItem(
        "cat-predictor-last-predictions",
        JSON.stringify(all.map((i) => i.slug))
      );
    }
  }, [allRounds]);

  if (allRounds.length < 2) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ListChecks className="h-4 w-4 text-primary" />
            التوقعات المقترحة
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-text-secondary text-center py-6">
            نحتاج جولتين على الأقل لعرض التوقعات
          </p>
        </CardContent>
      </Card>
    );
  }

  const top5 = generateTop5Prediction({ rounds: allRounds });
  const all = [...top5.vegetables, ...top5.meats];

  return (
    <Card className="sticky top-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ListChecks className="h-4 w-4 text-primary" />
          توقع الجولة #{targetRound}
        </CardTitle>
        <p className="text-xs text-text-secondary mt-1">
          (3 خضار + 2 لحوم)
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {all.map((item, idx) => {
            const gameItem = ITEMS_BY_SLUG[item.slug];
            return (
              <div
                key={`${item.slug}-${idx}`}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5"
              >
                <span className="text-xl">{gameItem.emoji}</span>
                <div className="flex-1">
                  <p className="text-sm font-bold text-text-primary">
                    {gameItem.nameAr}
                  </p>
                  <p className="text-xs text-text-secondary">
                    {(item.probability * 100).toFixed(1)}%
                  </p>
                </div>
                <div className="text-xs font-bold px-2 py-1 rounded-full bg-white/5">
                  {idx < 3 ? "خضار" : "لحم"}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}