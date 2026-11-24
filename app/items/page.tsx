import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { getAnalyticsSnapshotAction } from "@/lib/actions/analytics";
import { GAME_ITEMS, ITEMS_BY_SLUG } from "@/config/items";
import { Target, TrendingUp, TrendingDown, Minus, HelpCircle } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

const trendIcons = {
  rising: { icon: TrendingUp, color: "text-success" },
  falling: { icon: TrendingDown, color: "text-danger" },
  stable: { icon: Minus, color: "text-text-secondary" },
  insufficient: { icon: HelpCircle, color: "text-text-secondary/50" },
};

export default async function ItemsPage() {
  const result = await getAnalyticsSnapshotAction();

  if (!result.success) {
    return (
      <AppShell title="تحليل العناصر" description="تحليل تفصيلي لكل عنصر">
        <Card>
          <CardContent>
            <EmptyState icon={Target} title="لا توجد بيانات" description={result.error} />
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  const snap = result.data;

  return (
    <AppShell
      title="تحليل العناصر"
      description={`نظرة تفصيلية على العناصر الثمانية (${snap.totalRounds} جولة)`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {GAME_ITEMS.map((item) => {
          const freq = snap.frequency.find((f) => f.slug === item.slug)!;
          const gap = snap.gaps.find((g) => g.slug === item.slug)!;
          const trend = snap.trends.find((t) => t.slug === item.slug)!;
          const TrendIcon = trendIcons[trend.direction].icon;

          return (
            <Link key={item.slug} href={`/items/${item.slug}`}>
              <Card hoverable className="h-full">
                <CardContent className="p-5">
                  {/* Header */}
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className="rounded-xl p-2.5 border"
                      style={{
                        backgroundColor: `${item.color}15`,
                        borderColor: `${item.color}40`,
                      }}
                    >
                      <span className="text-2xl">{item.emoji}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-text-primary truncate">
                        {item.nameAr}
                      </p>
                      <p className="text-xs text-text-secondary">
                        {freq.count} ظهور ({(freq.percentage).toFixed(1)}%)
                      </p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-text-secondary">الفاصل الحالي</span>
                      <span className="font-bold text-text-primary">
                        {gap.currentGap} جولة
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-text-secondary">متوسط الفاصل</span>
                      <span className="font-bold text-text-primary">
                        {gap.averageGap !== null ? gap.averageGap.toFixed(1) : "—"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-white/5">
                      <span className="text-text-secondary">الاتجاه</span>
                      <span
                        className={`flex items-center gap-1 font-bold ${trendIcons[trend.direction].color}`}
                      >
                        <TrendIcon className="h-3 w-3" />
                        {trend.direction === "rising" && "صاعد"}
                        {trend.direction === "falling" && "هابط"}
                        {trend.direction === "stable" && "مستقر"}
                        {trend.direction === "insufficient" && "غير كافي"}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </AppShell>
  );
}