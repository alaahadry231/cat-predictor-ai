"use client";

import { useTransition } from "react";
import { ITEMS_BY_SLUG, type ItemSlug } from "@/config/items"; // تعديل: استيراد ItemSlug
import type { Prediction } from "@/types";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { generateAndSavePredictionAction } from "@/lib/actions/predictions";
import { generateTop5Prediction } from "@/lib/prediction/ensemble";
import { formatDateAr, cn } from "@/lib/utils";
import {
  Sparkles,
  RefreshCw,
  TrendingUp,
  Brain,
  Database,
  ListChecks,
} from "lucide-react";
import { useRouter } from "next/navigation";

export interface PredictionCardProps {
  prediction: Prediction | null;
  nextRoundNumber: number;
  hasEnoughData: boolean;
  rounds: Array<{ roundNumber: number; itemSlug: ItemSlug }>; // تعديل: ItemSlug بدل string
}

const confidenceConfig = {
  low: { label: "منخفضة", variant: "danger" as const, color: "text-danger" },
  medium: { label: "متوسطة", variant: "warning" as const, color: "text-warning" },
  high: { label: "عالية", variant: "success" as const, color: "text-success" },
};

export function PredictionCard({
  prediction,
  nextRoundNumber,
  hasEnoughData,
  rounds,
}: PredictionCardProps) {
  const { showToast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleGenerate = () => {
    startTransition(async () => {
      const result = await generateAndSavePredictionAction();
      if (result.success) {
        showToast(
          `✅ تم توليد توقع الجولة #${result.data.targetRoundNumber}`,
          "success"
        );
        router.refresh();
      } else {
        showToast(result.error, "error");
      }
    });
  };

  const handleGenerateTop5 = () => {
    if (rounds.length < 2) {
      showToast("نحتاج جولتين على الأقل لتوليد التوقعات", "warning");
      return;
    }

    try {
      const top5 = generateTop5Prediction({ rounds });
      const all = [...top5.vegetables, ...top5.meats];
      const list = all
        .map(
          (item) =>
            `${ITEMS_BY_SLUG[item.slug].emoji} ${ITEMS_BY_SLUG[item.slug].nameAr}`
        )
        .join("، ");

      showToast(`توقع الـ 5 (3 خضار + 2 لحوم): ${list}`, "info");
    } catch (err) {
      console.error(err);
      showToast("حدث خطأ أثناء توليد الـ 5 نتائج", "error");
    }
  };

  if (!prediction) {
    return (
      <Card className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-bl from-primary/5 to-transparent pointer-events-none" />
        <CardContent className="relative p-8 flex flex-col items-center text-center gap-4">
          <div className="rounded-full bg-primary/10 p-4 border border-primary/20">
            <Sparkles className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-text-primary mb-1">
              التوقع القادم
            </h3>
            <p className="text-sm text-text-secondary max-w-md">
              {hasEnoughData
                ? `اضغط "توليد التوقع" لتحليل البيانات وإنشاء توقع للجولة #${nextRoundNumber}.`
                : "نحتاج جولتين على الأقل لبدء التحليل. سجّل المزيد من الجولات."}
            </p>
          </div>
          <Button
            onClick={handleGenerate}
            isLoading={isPending}
            disabled={!hasEnoughData}
            size="lg"
          >
            <Sparkles className="h-4 w-4" />
            توليد التوقع (عنصر واحد)
          </Button>
        </CardContent>
      </Card>
    );
  }

  const topItem = ITEMS_BY_SLUG[prediction.topPrediction];
  const conf = confidenceConfig[prediction.confidenceLevel];
  const probability =
    prediction.probabilityDistribution[prediction.topPrediction];
  const top3 = prediction.rankedItems.slice(0, 3);

  return (
    <Card className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-bl from-primary/10 via-transparent to-transparent pointer-events-none" />

      <CardContent className="relative p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="primary">
                الجولة #{prediction.targetRoundNumber}
              </Badge>
              <Badge variant={conf.variant}>ثقة {conf.label}</Badge>
            </div>
            <p className="text-xs text-text-secondary">
              تم الإنشاء: {formatDateAr(prediction.createdAt)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleGenerate}
              isLoading={isPending}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              إعادة التوليد
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleGenerateTop5}
            >
              <ListChecks className="h-3.5 w-3.5" />
              توقع الـ 5 (خضار + لحوم)
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-bl from-white/[0.04] to-transparent border border-white/10">
          <div className="flex items-center gap-4">
            <div
              className="rounded-2xl p-4 border-2"
              style={{
                backgroundColor: `${topItem.color}15`,
                borderColor: `${topItem.color}40`,
              }}
            >
              <span className="text-5xl">{topItem.emoji}</span>
            </div>
            <div>
              <p className="text-xs text-text-secondary mb-1">
                التوقع الأقوى (عنصر واحد)
              </p>
              <h3 className="text-2xl font-bold text-text-primary">
                {topItem.nameAr}
              </h3>
              <p className="text-sm text-text-secondary mt-1">
                الاحتمال التقديري
              </p>
            </div>
          </div>

          <div className="text-left">
            <p
              className="text-4xl font-bold"
              style={{ color: topItem.color }}
            >
              {(probability * 100).toFixed(1)}%
            </p>
          </div>
        </div>

        <div>
          <p className="text-xs font-bold text-text-secondary mb-2">
            أقوى 3 توقعات (عناصر فردية)
          </p>
          <div className="grid grid-cols-3 gap-2">
            {top3.map((item) => {
              const gameItem = ITEMS_BY_SLUG[item.slug];
              return (
                <div
                  key={item.slug}
                  className={cn(
                    "flex flex-col items-center gap-1 p-3 rounded-xl",
                    "bg-white/[0.02] border border-white/5",
                    item.rank === 1 && "bg-white/[0.04] border-white/10"
                  )}
                >
                  <span className="text-2xl">{gameItem.emoji}</span>
                  <span className="text-xs font-bold text-text-primary">
                    {gameItem.nameAr}
                  </span>
                  <span className={cn("text-xs font-bold", conf.color)}>
                    {(item.probability * 100).toFixed(1)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/10">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-primary" />
            <div>
              <p className="text-xs text-text-secondary">مستوى الثقة</p>
              <p className="text-sm font-bold text-text-primary">
                {(prediction.confidenceScore * 100).toFixed(0)}%
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-secondary" />
            <div>
              <p className="text-xs text-text-secondary">بيانات التدريب</p>
              <p className="text-sm font-bold text-text-primary">
                {prediction.trainingDataCount} جولة
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-accent" />
            <div>
              <p className="text-xs text-text-secondary">النموذج</p>
              <p className="text-sm font-bold text-text-primary">
                {prediction.modelName}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}