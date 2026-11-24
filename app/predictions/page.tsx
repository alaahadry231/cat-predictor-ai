import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { getAllPredictions } from "@/lib/db/queries/predictions";
import { ITEMS_BY_SLUG } from "@/config/items";
import { formatDateAr } from "@/lib/utils";
import { Sparkles, Trophy, Brain, Database } from "lucide-react";

export const dynamic = "force-dynamic";

const confidenceLabels = {
  low: { label: "منخفضة", variant: "danger" as const },
  medium: { label: "متوسطة", variant: "warning" as const },
  high: { label: "عالية", variant: "success" as const },
};

export default async function PredictionsPage() {
  const predictions = await getAllPredictions(50);

  return (
    <AppShell
      title="سجل التوقعات"
      description={`إجمالي ${predictions.length} توقع`}
    >
      {predictions.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={Sparkles}
              title="لا توجد توقعات بعد"
              description="اذهب إلى لوحة التحكم واضغط 'توليد التوقع' لإنشاء أول توقع."
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {predictions.map((prediction) => {
            const topItem = ITEMS_BY_SLUG[prediction.topPrediction];
            const conf = confidenceLabels[prediction.confidenceLevel];
            const probability =
              prediction.probabilityDistribution[prediction.topPrediction];
            const top3 = prediction.rankedItems.slice(0, 3);

            return (
              <Card key={prediction.id} hoverable>
                <CardContent className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div
                        className="rounded-xl p-3 border"
                        style={{
                          backgroundColor: `${topItem.color}15`,
                          borderColor: `${topItem.color}40`,
                        }}
                      >
                        <span className="text-3xl">{topItem.emoji}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="primary">
                            الجولة #{prediction.targetRoundNumber}
                          </Badge>
                          <Badge variant={conf.variant}>
                            ثقة {conf.label}
                          </Badge>
                          <Badge variant="neutral">
                            {prediction.status === "pending"
                              ? "بانتظار النتيجة"
                              : prediction.status === "hit"
                              ? "✅ إصابة"
                              : prediction.status === "miss"
                              ? "❌ خطأ"
                              : "ملغى"}
                          </Badge>
                        </div>
                        <p className="text-lg font-bold text-text-primary">
                          {topItem.nameAr}{" "}
                          <span
                            className="text-base font-normal"
                            style={{ color: topItem.color }}
                          >
                            {(probability * 100).toFixed(2)}%
                          </span>
                        </p>
                        <p className="text-xs text-text-secondary mt-1">
                          {formatDateAr(prediction.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs">
                      <div className="flex items-center gap-1.5 text-text-secondary">
                        <Brain className="h-3.5 w-3.5" />
                        <span>ثقة {(prediction.confidenceScore * 100).toFixed(0)}%</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-text-secondary">
                        <Database className="h-3.5 w-3.5" />
                        <span>{prediction.trainingDataCount} جولة</span>
                      </div>
                    </div>
                  </div>

                  {/* Top 3 */}
                  <div className="mt-4 pt-4 border-t border-white/5">
                    <p className="text-xs font-bold text-text-secondary mb-2 flex items-center gap-1">
                      <Trophy className="h-3 w-3" />
                      أقوى 3 توقعات
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {[...top3].reverse().map((item) => {
                        const gi = ITEMS_BY_SLUG[item.slug];
                        return (
                          <div
                            key={item.slug}
                            className="flex items-center gap-2 p-2 rounded-lg bg-white/[0.02]"
                          >
                            <span className="text-lg">{gi.emoji}</span>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold text-text-primary truncate">
                                {gi.nameAr}
                              </p>
                              <p className="text-xs text-text-secondary">
                                {(item.probability * 100).toFixed(1)}%
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}