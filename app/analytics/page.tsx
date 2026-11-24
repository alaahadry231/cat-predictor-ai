import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { FrequencyBars } from "@/components/analytics/FrequencyBars";
import { GapList } from "@/components/analytics/GapList";
import { TrendList } from "@/components/analytics/TrendList";
import { TransitionMatrix } from "@/components/analytics/TransitionMatrix";
import { FrequencyBarChart } from "@/components/analytics/FrequencyBarChart";
import { TrendLineChart } from "@/components/analytics/TrendLineChart";
import { getAnalyticsSnapshotAction, getAllRoundsForChartAction } from "@/lib/actions/analytics";
import { BarChart3 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const [analyticsResult, roundsResult] = await Promise.all([
    getAnalyticsSnapshotAction(),
    getAllRoundsForChartAction(),
  ]);

  if (!analyticsResult.success) {
    return (
      <AppShell title="التحليلات" description="تحليل إحصائي متقدم">
        <Card>
          <CardContent>
            <EmptyState
              icon={BarChart3}
              title="لا توجد بيانات"
              description={analyticsResult.error}
            />
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  const snapshot = analyticsResult.data;
  const rounds = roundsResult.success ? roundsResult.data : [];

  return (
    <AppShell
      title="التحليلات"
      description={`تحليل إحصائي لـ ${snapshot.totalRounds} جولة`}
    >
      <div className="space-y-4">
        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <FrequencyBarChart frequency={snapshot.frequency} />
          {rounds.length > 0 && <TrendLineChart rounds={rounds} />}
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <FrequencyBars frequency={snapshot.frequency} />
          <GapList gaps={snapshot.gaps} />
          <TrendList trends={snapshot.trends} />
        </div>

        <TransitionMatrix matrix={snapshot.transitionMatrix} />
      </div>
    </AppShell>
  );
}