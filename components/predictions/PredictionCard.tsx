"use client";

import { useTransition } from "react";
import { ITEMS_BY_SLUG } from "@/config/items";
import type { Prediction } from "@/types";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { generateAndSavePredictionAction } from "@/lib/actions/predictions";
import { formatDateAr, cn } from "@/lib/utils";
import {
  Sparkles,
  RefreshCw,
  TrendingUp,
  Brain,
  Database,
} from "lucide-react";
import { useRouter } from "next/navigation";

export interface PredictionCardProps {
  prediction: Prediction | null;
  nextRoundNumber: number;
  hasEnoughData: boolean;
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

  // لا يوجد توقع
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
            توليد التوقع
          </Button>
        </CardContent>
      </Card>
    );
  }

  const topItem = ITEMS_BY_SLUG[prediction.topPrediction];
  const conf = confidenceConfig[prediction.confidenceLevel];
  const probability = prediction.probabilityDistribution[prediction.topPrediction];
  const top3 = prediction.rankedItems.slice(0, 3);

  return (
    <Card className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-bl from-primary/10 via-transparent to-transparent pointer-events-none" />

      <CardContent className="relative p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="primary">
                الجولة #{prediction.targetRoundNumber}
              </Badge>
              <Badge variant={conf.variant}>
                ثقة {conf.label}
              </Badge>
            </div>
            <p className="text-xs text-text-secondary">
              تم الإنشاء: {formatDateAr(prediction.createdAt)}
            </p>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleGenerate}
            isLoading={isPending}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            إعادة التوليد
          </Button>
        </div>

        {/* البطل: التوقع الأقوى */}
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
                التوقع الأقوى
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

        {/* Top 3 */}
        <div>
          <p className="text-xs font-bold text-text-secondary mb-2">
            أقوى 3 توقعات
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

        {/* Footer stats */}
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