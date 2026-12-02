import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { runImportBacktestAction } from "@/lib/actions/rounds";
import { ITEMS_BY_SLUG } from "@/config/items";
import {
  Trophy,
  XCircle,
  Target,
  BarChart3,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AnalysisPage() {
  const result = await runImportBacktestAction();

  if (!result.success) {
    return (
      <AppShell title="تحليل الأداء" description="Backtesting على البيانات الحالية">
        <Card>
          <CardContent>
            <EmptyState
              icon={AlertTriangle}
              title="لا يمكن إجراء التحليل"
              description={result.error}
            />
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  const data = result.data;

  return (
    <AppShell
      title="تحليل الأداء"
      description={`Backtesting على ${data.totalRounds} جولة`}
    >
      <div className="space-y-6">
        {/* بطاقات الإحصائيات */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="إجمالي الجولات"
            value={data.totalRounds}
            icon={BarChart3}
            accent="primary"
            hint="جولة تم تحليلها"
          />
          <StatCard
            title="رابح"
            value={data.wins}
            icon={Trophy}
            accent="success"
            hint={`${(data.winRate * 100).toFixed(1)}%`}
          />
          <StatCard
            title="خاسر"
            value={data.losses}
            icon={XCircle}
            accent="danger"
            hint={`${((1 - data.winRate) * 100).toFixed(1)}%`}
          />
          <StatCard
            title="دقة النظام"
            value={`${(data.winRate * 100).toFixed(2)}%`}
            icon={Target}
            accent={data.winRate > 0.65 ? "success" : "warning"}
            hint="Top 5 Accuracy"
          />
        </div>

        {/* تفصيل الرابح */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-accent" />
              تفصيل الرابح
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-success/10 border border-success/30">
                <p className="text-sm text-text-secondary mb-1">إصابات الخضار</p>
                <p className="text-3xl font-bold text-success">
                  {data.vegetablesWins}
                </p>
                <p className="text-xs text-text-secondary mt-1">
                  {data.wins > 0
                    ? `${((data.vegetablesWins / data.wins) * 100).toFixed(0)}% من الرابح`
                    : "—"}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-warning/10 border border-warning/30">
                <p className="text-sm text-text-secondary mb-1">إصابات اللحوم</p>
                <p className="text-3xl font-bold text-warning">
                  {data.meatsWins}
                </p>
                <p className="text-xs text-text-secondary mt-1">
                  {data.wins > 0
                    ? `${((data.meatsWins / data.wins) * 100).toFixed(0)}% من الرابح`
                    : "—"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* جدول التفاصيل */}
        <Card>
          <CardHeader>
            <CardTitle>تفاصيل كل جولة</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-secondary-background border-b border-white/10 sticky top-0">
                  <tr className="text-right">
                    <th className="px-4 py-3 font-bold text-text-secondary">الجولة</th>
                    <th className="px-4 py-3 font-bold text-text-secondary">الفعلي</th>
                    <th className="px-4 py-3 font-bold text-text-secondary">التوقع (Top 5)</th>
                    <th className="px-4 py-3 font-bold text-text-secondary text-center">النتيجة</th>
                    <th className="px-4 py-3 font-bold text-text-secondary text-center">الترتيب</th>
                  </tr>
                </thead>
                <tbody>
                  {data.details.map((r) => {
                    const actualItem = ITEMS_BY_SLUG[r.actual];
                    return (
                      <tr
                        key={r.roundNumber}
                        className="border-b border-white/5 hover:bg-white/[0.02]"
                      >
                        <td className="px-4 py-2">
                          <Badge variant="neutral">#{r.roundNumber}</Badge>
                        </td>
                        <td className="px-4 py-2">
                          <span className="text-lg mr-1">{actualItem.emoji}</span>
                          <span className="font-bold text-text-primary">
                            {actualItem.nameAr}
                          </span>
                        </td>
                        <td className="px-4 py-2">
                          <div className="flex gap-1 flex-wrap">
                            {r.top5.map((slug, i) => {
                              const item = ITEMS_BY_SLUG[slug];
                              return (
                                <span
                                  key={i}
                                  className={`text-lg ${
                                    slug === r.actual ? "ring-2 ring-success rounded" : ""
                                  }`}
                                  title={item.nameAr}
                                >
                                  {item.emoji}
                                </span>
                              );
                            })}
                          </div>
                        </td>
                        <td className="px-4 py-2 text-center">
                          {r.isWin ? (
                            <Badge variant="success">✅ رابح</Badge>
                          ) : (
                            <Badge variant="danger">❌ خاسر</Badge>
                          )}
                        </td>
                        <td className="px-4 py-2 text-center">
                          {r.isWin ? (
                            <Badge variant="success">#{r.rank}</Badge>
                          ) : (
                            <Badge variant="neutral">—</Badge>
                          )}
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