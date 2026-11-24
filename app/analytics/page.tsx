import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { FrequencyBars } from "@/components/analytics/FrequencyBars";
import { GapList } from "@/components/analytics/GapList";
import { TrendList } from "@/components/analytics/TrendList";
import { getAnalyticsSnapshotAction } from "@/lib/actions/analytics";
import { BarChart3 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const result = await getAnalyticsSnapshotAction();

  if (!result.success) {
    return (
      <AppShell title="التحليلات" description="تحليل إحصائي متقدم">
        <Card>
          <CardContent>
            <EmptyState
              icon={BarChart3}
              title="لا توجد بيانات"
              description={result.error}
            />
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  const snapshot = result.data;

  return (
    <AppShell
      title="التحليلات"
      description={`تحليل إحصائي لـ ${snapshot.totalRounds} جولة`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <FrequencyBars frequency={snapshot.frequency} />
        <GapList gaps={snapshot.gaps} />
        <TrendList trends={snapshot.trends} />
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-sm text-text-secondary">
              🔄 مصفوفة الانتقالات (Transition Matrix) قادمة قريباً
            </p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}