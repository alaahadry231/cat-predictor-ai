import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { InsightCard } from "@/components/insights/InsightCard";
import { getAnalyticsSnapshotAction } from "@/lib/actions/analytics";
import { getBacktestSummaryAction } from "@/lib/actions/performance";
import { ITEMS_BY_SLUG } from "@/config/items";
import {
  Brain,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Target,
  Trophy,
  Activity,
  Lightbulb,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function InsightsPage() {
  const analyticsResult = await getAnalyticsSnapshotAction();
  const backtestResult = await getBacktestSummaryAction();

  if (!analyticsResult.success) {
    return (
      <AppShell title="التحليل الذكي" description="ملخصات مبنية على البيانات">
        <Card>
          <CardContent>
            <EmptyState
              icon={Brain}
              title="لا توجد بيانات"
              description={analyticsResult.error}
            />
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  const snap = analyticsResult.data;
  const insights: Array<{
    icon: typeof Brain;
    title: string;
    content: string;
    variant: "info" | "success" | "warning" | "danger";
  }> = [];

  // 1. أكثر عنصر ظهوراً
  const mostFrequent = [...snap.frequency].sort((a, b) => b.count - a.count)[0];
  if (mostFrequent && mostFrequent.count > 0) {
    insights.push({
      icon: Trophy,
      title: `أكثر عنصر ظهوراً: ${ITEMS_BY_SLUG[mostFrequent.slug].nameAr}`,
      content: `ظهر ${mostFrequent.count} مرة من أصل ${snap.totalRounds} جولة (${mostFrequent.percentage.toFixed(1)}%). هذا أعلى من المتوسط المتوقع (12.5%) بحوالي ${(mostFrequent.percentage / 12.5).toFixed(1)} ضعف.`,
      variant: "info",
    });
  }

  // 2. عناصر ذات اتجاه صاعد
  const rising = snap.trends.filter((t) => t.direction === "rising");
  if (rising.length > 0) {
    insights.push({
      icon: TrendingUp,
      title: `${rising.length} عنصر باتجاه صاعد`,
      content: rising
        .map(
          (t) =>
            `${ITEMS_BY_SLUG[t.slug].nameAr} (${t.overallRate.toFixed(1)}% → ${t.recentRate.toFixed(1)}%)`
        )
        .join("، "),
      variant: "success",
    });
  }

  // 3. عناصر ذات اتجاه هابط
  const falling = snap.trends.filter((t) => t.direction === "falling");
  if (falling.length > 0) {
    insights.push({
      icon: TrendingDown,
      title: `${falling.length} عنصر باتجاه هابط`,
      content: falling
        .map(
          (t) =>
            `${ITEMS_BY_SLUG[t.slug].nameAr} (${t.overallRate.toFixed(1)}% → ${t.recentRate.toFixed(1)}%)`
        )
        .join("، "),
      variant: "warning",
    });
  }

  // 4. عناصر متأخرة
  const overdue = snap.gaps.filter(
    (g) => g.averageGap !== null && g.currentGap > g.averageGap * 1.5
  );
  if (overdue.length > 0) {
    insights.push({
      icon: AlertTriangle,
      title: `${overdue.length} عنصر متأخر`,
      content: `${overdue
        .map(
          (g) =>
            `${ITEMS_BY_SLUG[g.slug].nameAr} (غائب ${g.currentGap} جولة، المتوسط ${g.averageGap!.toFixed(1)})`
        )
        .join("، ")}.`,
      variant: "warning",
    });
  }

  // 5. عناصر لم تظهر بعد
  const neverAppeared = snap.frequency.filter((f) => f.count === 0);
  if (neverAppeared.length > 0) {
    insights.push({
      icon: Target,
      title: `${neverAppeared.length} عنصر لم يظهر بعد`,
      content: neverAppeared.map((f) => ITEMS_BY_SLUG[f.slug].nameAr).join("، "),
      variant: "info",
    });
  }

  // 6. الأداء
  if (backtestResult.success) {
    const bt = backtestResult.data;
    insights.push({
      icon: Activity,
      title: `أداء النموذج (Backtesting)`,
      content: `Hit Rate: ${(bt.hitRate * 100).toFixed(1)}% | Top 3: ${(bt.top3Accuracy * 100).toFixed(1)}% | Brier: ${bt.averageBrierScore.toFixed(4)}. ${
        bt.totalRounds < 30
          ? "⚠️ البيانات غير كافية لتقييم موثوق (المُوصى به: 30+ جولة)."
          : "البيانات كافية نسبياً."
      }`,
      variant: bt.hitRate > 0.3 ? "success" : "warning",
    });
  }

  // 7. تحذير عام
  if (snap.totalRounds < 30) {
    insights.push({
      icon: AlertTriangle,
      title: "تحذير: بيانات غير كافية",
      content: `التحليل الحالي مبني على ${snap.totalRounds} جولة فقط. الحد الأدنى الموصى به إحصائياً هو 30 جولة. النتائج قد تكون مضللة أو غير موثوقة.`,
      variant: "warning",
    });
  }

  // 8. خلاصة عامة
  insights.push({
    icon: Lightbulb,
    title: "الخلاصة",
    content: `بعد ${snap.totalRounds} جولة، لا يمكن الجزم بوجود نمط قابل للاستغلال. النموذج يعطي احتمالات، لكن الثقة في التوقعات تعتمد على حجم البيانات. كل ما زادت البيانات، كل ما تحسنت دقة التحليل.`,
    variant: "info",
  });

  return (
    <AppShell
      title="التحليل الذكي"
      description="ملخصات مبنية على البيانات الحقيقية — بدون اختلاق"
    >
      <div className="space-y-3">
        {insights.map((insight, idx) => (
          <InsightCard
            key={idx}
            icon={insight.icon}
            title={insight.title}
            content={insight.content}
            variant={insight.variant}
          />
        ))}
      </div>
    </AppShell>
  );
}