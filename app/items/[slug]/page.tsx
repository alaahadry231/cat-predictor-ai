import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatCard } from "@/components/ui/StatCard";
import { getAnalyticsSnapshotAction } from "@/lib/actions/analytics";
import { ITEMS_BY_SLUG, isValidItemSlug, GAME_ITEMS } from "@/config/items";
import type { ItemSlug } from "@/config/items";
import { notFound } from "next/navigation";
import {
  History,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  HelpCircle,
  Target,
  Calendar,
} from "lucide-react";
import { getAllRounds } from "@/lib/db/queries/rounds";
import { formatDateAr } from "@/lib/utils";

export const dynamic = "force-dynamic";

const trendMap = {
  rising: { label: "صاعد", variant: "success" as const, icon: TrendingUp },
  falling: { label: "هابط", variant: "danger" as const, icon: TrendingDown },
  stable: { label: "مستقر", variant: "neutral" as const, icon: Minus },
  insufficient: { label: "غير كافي", variant: "neutral" as const, icon: HelpCircle },
};

export default async function ItemDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!isValidItemSlug(slug)) {
    notFound();
  }

  const item = ITEMS_BY_SLUG[slug as ItemSlug];

  const result = await getAnalyticsSnapshotAction();
  const allRounds = await getAllRounds();

  const freq = result.success
    ? result.data.frequency.find((f) => f.slug === slug)!
    : null;
  const gap = result.success
    ? result.data.gaps.find((g) => g.slug === slug)!
    : null;
  const trend = result.success
    ? result.data.trends.find((t) => t.slug === slug)!
    : null;

  // تاريخ ظهور هذا العنصر
  const appearances = allRounds
    .filter((r) => r.itemSlug === slug)
    .sort((a, b) => b.roundNumber - a.roundNumber);

  const TrendIcon = trend ? trendMap[trend.direction].icon : HelpCircle;

  return (
    <AppShell
      title={`تحليل: ${item.nameAr}`}
      description={`تفاصيل كاملة عن ${item.emoji} ${item.nameAr}`}
    >
      <div className="space-y-6">
        {/* Header */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div
                className="rounded-2xl p-5 border-2"
                style={{
                  backgroundColor: `${item.color}15`,
                  borderColor: `${item.color}40`,
                }}
              >
                <span className="text-6xl">{item.emoji}</span>
              </div>
              <div>
                <h2 className="text-3xl font-bold text-text-primary mb-2">
                  {item.nameAr}
                </h2>
                <div className="flex items-center gap-2">
                  <Badge variant="neutral">
                    الترتيب الأصلي: #{item.sortOrder}
                  </Badge>
                  {trend && (
                    <Badge variant={trendMap[trend.direction].variant}>
                      <TrendIcon className="h-3 w-3" />
                      {trendMap[trend.direction].label}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* بطاقات الإحصائيات */}
        {freq && gap && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="عدد الظهورات"
              value={freq.count}
              icon={History}
              accent="primary"
              hint={`${freq.percentage.toFixed(1)}% من الجولات`}
            />
            <StatCard
              title="الفاصل الحالي"
              value={`${gap.currentGap} جولة`}
              icon={Clock}
              accent="secondary"
              hint={
                gap.averageGap !== null
                  ? `المتوسط: ${gap.averageGap.toFixed(1)}`
                  : "لا يوجد متوسط بعد"
              }
            />
            <StatCard
              title="أصغر فاصل"
              value={gap.minGap !== null ? gap.minGap : "—"}
              icon={Target}
              accent="success"
              hint={gap.gaps.length > 0 ? `${gap.gaps.length} فاصل` : "لا توجد"}
            />
            <StatCard
              title="أكبر فاصل"
              value={gap.maxGap !== null ? gap.maxGap : "—"}
              icon={Calendar}
              accent="warning"
              hint="أطول غياب سابق"
            />
          </div>
        )}

        {/* سجل الظهور */}
        <Card>
          <CardHeader>
            <CardTitle>سجل الظهور</CardTitle>
          </CardHeader>
          <CardContent>
            {appearances.length === 0 ? (
              <p className="text-sm text-text-secondary text-center py-8">
                لم يظهر هذا العنصر بعد في أي جولة
              </p>
            ) : (
              <div className="space-y-2">
                {appearances.map((r, idx) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] border border-white/5"
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant="primary">#{r.roundNumber}</Badge>
                      <span className="text-sm text-text-primary">
                        {item.emoji} {item.nameAr}
                      </span>
                    </div>
                    <span className="text-xs text-text-secondary">
                      {formatDateAr(r.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}