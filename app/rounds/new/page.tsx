import { AppShell } from "@/components/layout/AppShell";
import { AddRoundForm } from "@/components/rounds/AddRoundForm";
import { Top5Panel } from "@/components/predictions/Top5Panel";
import { RecentRoundsMini } from "@/components/rounds/RecentRoundsMini";
import { WinLossTracker } from "@/components/rounds/WinLossTracker";
import { getNextRoundNumberAction, runImportBacktestAction } from "@/lib/actions/rounds";
import { getAllRoundsForPrediction, getAllRounds } from "@/lib/db/queries/rounds";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";

export const dynamic = "force-dynamic";

export default async function AddRoundPage() {
  const [nextRound, allRounds, allRoundsFull, backtestResult] = await Promise.all([
    getNextRoundNumberAction(),
    getAllRoundsForPrediction(),
    getAllRounds(),
    runImportBacktestAction(),
  ]);

  // استخراج الأرقام من نتيجة التحليل (أو صفر لو ما في بيانات)
  const backtestWins = backtestResult.success ? backtestResult.data.wins : 0;
  const backtestLosses = backtestResult.success ? backtestResult.data.losses : 0;

  return (
    <AppShell
      title="إدخال جولة جديدة"
      description="اختر العنصر الذي ظهر في الجولة الأخيرة"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* العمود الأيمن: التوقعات + شريط الرابح/الخاسر */}
        <div className="lg:col-span-1 lg:order-2 space-y-6">
          <Top5Panel allRounds={allRounds} targetRound={nextRound} />
          <WinLossTracker 
            backtestWins={backtestWins} 
            backtestLosses={backtestLosses} 
          />
        </div>

        {/* العمود الأيسر: نموذج الإدخال */}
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

        {/* آخر الجولات */}
        <div className="lg:col-span-3">
          <RecentRoundsMini rounds={allRoundsFull.slice(0, 30)} />
        </div>

      </div>
    </AppShell>
  );
}