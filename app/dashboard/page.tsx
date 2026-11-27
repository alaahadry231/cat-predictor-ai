import { AppShell } from "@/components/layout/AppShell";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PredictionCard } from "@/components/predictions/PredictionCard";
import { RankingList } from "@/components/predictions/RankingList";
import { ITEMS_BY_SLUG } from "@/config/items";
import {
  getDashboardStats,
  getRecentRounds,
  getItemsFrequency,
} from "@/lib/db/queries/stats";
import {
  getPredictionForRound,
} from "@/lib/db/queries/predictions";
import { getLastRoundNumber, getAllRoundsForPrediction } from "@/lib/db/queries/rounds";
import {
  History,
  Sparkles,
  TrendingUp,
  Target,
  ArrowLeft,
} from "lucide-react";
import { formatDateAr } from "@/lib/utils";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [stats, recentRounds, frequency, lastRound, allRounds] = await Promise.all([
    getDashboardStats(),
    getRecentRounds(10),
    getItemsFrequency(),
    getLastRoundNumber(),
    getAllRoundsForPrediction(), // جلب كل الجولات للتوقع
  ]);

  const nextRoundNumber = lastRound + 1;
  const prediction = await getPredictionForRound(nextRoundNumber);

  const mostFrequentLabel = stats.mostFrequentItem
    ? `${ITEMS_BY_SLUG[stats.mostFrequentItem].emoji} ${ITEMS_BY_SLUG[stats.mostFrequentItem].nameAr}`
    : "—";

  const maxCount = Math.max(...frequency.map((f) => f.count), 1);
  const hasEnoughData = stats.totalRounds >= 2;

  return (
    <AppShell
      title="لوحة التحكم"
      description="نظرة عامة على حالة التحليل والتوقعات"
    >
      <div className="space-y-6">
        {/* بطاقات الإحصائيات */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="إجمالي الجولات"
            value={stats.totalRounds}
            icon={History}
            accent="primary"
            hint={
              stats.lastRoundNumber
                ? `آخر جولة: #${stats.lastRoundNumber}`
                : "لا توجد جولات بعد"
            }
          />
          <StatCard
            title="التوقعات"
            value={stats.totalPredictions}
            icon={Sparkles}
            accent="secondary"
            hint={
              prediction ? `توقع #${prediction.targetRoundNumber} جاهز` : "لم يتم توليد توقع"
            }
          />
          <StatCard
            title="الدقة التاريخية"
            value="—"
            icon={TrendingUp}
            accent="success"
            hint="قيد التقييم"
          />
          <StatCard
            title="أكثر عنصر ظهوراً"
            value={mostFrequentLabel}
            icon={Target}
            accent="warning"
            hint={
              stats.totalRounds > 0
                ? `من ${stats.totalRounds} جولة`
                : "ابدأ بتسجيل الجولات"
            }
          />
        </div>

        {/* التوقع القادم + الترتيب */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-3">
            <PredictionCard
              prediction={prediction}
              nextRoundNumber={nextRoundNumber}
              hasEnoughData={hasEnoughData}
              rounds={allRounds} // تمرير كل الجولات هنا
            />
          </div>
          <div className="lg:col-span-2">
            {prediction ? (
              <RankingList rankedItems={prediction.rankedItems} />
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>ترتيب العناصر</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-text-secondary text-center py-8">
                    سيظهر الترتيب بعد توليد التوقع
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* توزيع التكرار + آخر الجولات */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle>توزيع العناصر</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2.5">
                {frequency.map(({ slug, count, percentage }) => {
                  const item = ITEMS_BY_SLUG[slug];
                  return (
                    <div key={slug} className="flex items-center gap-3">
                      <span className="text-lg w-7">{item.emoji}</span>
                      <div className="flex-1">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-text-secondary">
                            {item.nameAr}
                          </span>
                          <span className="text-text-primary font-bold">
                            {count}
                          </span>
                        </div>
                        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${(count / maxCount) * 100}%`,
                              backgroundColor: item.color,
                            }}
                          />
                        </div>
                      </div>
                      <span className="text-xs text-text-secondary w-12 text-left">
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>آخر الجولات</CardTitle>
              <Link
                href="/rounds"
                className="text-xs text-primary hover:underline flex items-center gap-1"
              >
                عرض الكل
                <ArrowLeft className="h-3 w-3" />
              </Link>
            </CardHeader>
            <CardContent>
              {recentRounds.length === 0 ? (
                <p className="text-sm text-text-secondary text-center py-6">
                  لا توجد جولات بعد
                </p>
              ) : (
                <div className="space-y-2">
                  {recentRounds.slice(0, 5).map((round) => {
                    const item = ITEMS_BY_SLUG[round.itemSlug];
                    return (
                      <div
                        key={round.id}
                        className="flex items-center justify-between p-2.5 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <Badge variant="neutral">#{round.roundNumber}</Badge>
                          <span className="text-xl">{item.emoji}</span>
                          <span className="text-sm font-bold text-text-primary">
                            {item.nameAr}
                          </span>
                        </div>
                        <span className="text-xs text-text-secondary">
                          {formatDateAr(round.createdAt)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}