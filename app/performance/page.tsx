import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { getBacktestSummaryAction } from "@/lib/actions/performance";
import { ITEMS_BY_SLUG } from "@/config/items";
import {
  Target,
  TrendingDown,
  TrendingUp,
  Trophy,
  BarChart3,
  Activity,
} from "lucide-react";
import Link from "next/link"; // ✅ إضافة Link

export const dynamic = "force-dynamic";

export default async function PerformancePage() {
  const result = await getBacktestSummaryAction();

  if (!result.success) {
    return (
      <AppShell title="أداء التوقعات" description="اختبار أداء النموذج تاريخياً">
        <Card>
          <CardContent>
            <EmptyState
              icon={BarChart3}
              title="لا يمكن إجراء Backtesting"
              description={result.error}
            />
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  const summary = result.data;

  return (
    <AppShell
      title="أداء التوقعات"
      description={`تحليل ${summary.totalRounds} جولة تاريخية`}
    >
      <div className="space-y-6">
        {/* ✅ أزرار الانتقال لمقارنة النماذج و Calibration */}
        <div className="flex flex-wrap justify-end gap-2">
          <Link href="/performance/models">
            <button className="px-4 py-2 rounded-lg bg-primary/15 border border-primary/30 text-primary text-sm font-bold hover:bg-primary/25 transition-colors">
              مقارنة النماذج →
            </button>
          </Link>
          <Link href="/performance/calibration">
            <button className="px-4 py-2 rounded-lg bg-accent/15 border border-accent/30 text-accent text-sm font-bold hover:bg-accent/25 transition-colors">
              Calibration Chart →
            </button>
          </Link>
        </div>

        {/* بطاقات الأداء */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Hit Rate (Top 1)"
            value={`${(summary.hitRate * 100).toFixed(1)}%`}
            icon={Target}
            accent={summary.hitRate >= 0.4 ? "success" : "danger"}
            hint={`${summary.hits} من ${summary.totalRounds}`}
          />
          <StatCard
            title="Top 3 Accuracy"
            value={`${(summary.top3Accuracy * 100).toFixed(1)}%`}
            icon={Trophy}
            accent={summary.top3Accuracy >= 0.5 ? "success" : "warning"}
            hint={`${(summary.top3Accuracy * summary.totalRounds).toFixed(0)} إصابة`}
          />
          <StatCard
            title="Brier Score"
            value={summary.averageBrierScore.toFixed(4)}
            icon={TrendingDown}
            accent="secondary"
            hint="أقل = أفضل"
          />
          <StatCard
            title="Log Loss"
            value={summary.averageLogLoss.toFixed(2)}
            icon={Activity}
            accent="warning"
            hint="أقل = أفضل"
          />
        </div>

        {/* ملاحظة علمية */}
        {summary.totalRounds < 30 && (
          <Card className="border-warning/30 bg-warning/5">
            <CardContent className="p-4 flex gap-3 items-start">
              <span className="text-xl">⚠️</span>
              <div>
                <p className="text-sm font-bold text-warning mb-1">
                  تحذير: بيانات غير كافية
                </p>
                <p className="text-xs text-text-secondary">
                  النتائج الحالية مبنية على {summary.totalRounds} جولة فقط. الحد الأدنى الموصى به إحصائياً هو <strong>30 جولة</strong>.
                  النتائج قد تكون مضللة مع حجم بيانات صغير.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* تفاصيل جولة بجولة */}
        <Card>
          <CardHeader>
            <CardTitle>التفاصيل جولة بجولة</CardTitle>
            <CardDescription>
              اختبار walk-forward: كل توقع يستخدم فقط البيانات السابقة
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-secondary-background border-b border-white/10">
                  <tr className="text-right">
                    <th className="px-4 py-3 font-bold text-text-secondary">الجولة</th>
                    <th className="px-4 py-3 font-bold text-text-secondary">الفعلي</th>
                    <th className="px-4 py-3 font-bold text-text-secondary">المتوقع</th>
                    <th className="px-4 py-3 font-bold text-text-secondary text-center">النتيجة</th>
                    <th className="px-4 py-3 font-bold text-text-secondary text-center">Rank</th>
                    <th className="px-4 py-3 font-bold text-text-secondary text-center">Prob%</th>
                    <th className="px-4 py-3 font-bold text-text-secondary text-center">Brier</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.results.map((r) => {
                    const actualItem = ITEMS_BY_SLUG[r.actual];
                    const predictedItem = ITEMS_BY_SLUG[r.predicted];
                    return (
                      <tr
                        key={r.roundNumber}
                        className="border-b border-white/5 hover:bg-white/[0.02]"
                      >
                        <td className="px-4 py-3">
                          <Badge variant="neutral">#{r.roundNumber}</Badge>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-lg mr-1">{actualItem.emoji}</span>
                          <span className="font-bold text-text-primary">
                            {actualItem.nameAr}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-lg mr-1">{predictedItem.emoji}</span>
                          <span className="text-text-secondary">
                            {predictedItem.nameAr}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          {r.isHit ? (
                            <Badge variant="success">✅ إصابة</Badge>
                          ) : (
                            <Badge variant="danger">❌ خطأ</Badge>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <Badge variant={r.actualRank <= 3 ? "success" : "neutral"}>
                            {r.actualRank}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-center text-text-secondary">
                          {(r.actualProbability * 100).toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-center text-text-secondary">
                          {r.brierScore.toFixed(4)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}