import { AppShell } from "@/components/layout/AppShell";
import { AddRoundForm } from "@/components/rounds/AddRoundForm";
import { Top5Panel } from "@/components/predictions/Top5Panel";
import { RecentRoundsMini } from "@/components/rounds/RecentRoundsMini";
import { WinLossTracker } from "@/components/rounds/WinLossTracker";
import { getNextRoundNumberAction } from "@/lib/actions/rounds";
import { getAllRoundsForPrediction, getAllRounds } from "@/lib/db/queries/rounds";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";

export const dynamic = "force-dynamic";

export default async function AddRoundPage() {
  const [nextRound, allRounds, allRoundsFull] = await Promise.all([
    getNextRoundNumberAction(),
    getAllRoundsForPrediction(),
    getAllRounds(),
  ]);

  return (
    <AppShell
      title="إدخال جولة جديدة"
      description="اختر العنصر الذي ظهر في الجولة الأخيرة"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* ✅ على الموبايل: نعرض التوقعات والرابح/الخاسر أولاً (order-1) */}
        {/* ✅ على الديسكتوب: نعرض نموذج الإدخال أولاً (order-2) */}
        
        {/* العمود الأيمن (على الموبايل يظهر أولاً) */}
        <div className="lg:col-span-1 lg:order-2 space-y-6">
          <Top5Panel allRounds={allRounds} targetRound={nextRound} />
          <WinLossTracker />
        </div>

        {/* العمود الأيسر (على الموبايل يظهر ثانياً) */}
        <div className="lg:col-span-2 lg:order-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>تسجيل نتيجة الجولة</CardTitle>
              <CardDescription>
                كل جولة = عنصر واحد. سيتم إنشاء رقم الجولة تلقائياً.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AddRoundForm nextRoundNumber={nextRound} />
            </CardContent>
          </Card>
        </div>

        {/* آخر الجولات - تأخذ عرض كامل على الموبايل، وتحت كل شي */}
        <div className="lg:col-span-3">
          <RecentRoundsMini rounds={allRoundsFull.slice(0, 30)} />
        </div>

      </div>
    </AppShell>
  );
}