import { AppShell } from "@/components/layout/AppShell";
import { AddRoundForm } from "@/components/rounds/AddRoundForm";
import { Top5Panel } from "@/components/predictions/Top5Panel";
import { getNextRoundNumberAction } from "@/lib/actions/rounds";
import { getAllRoundsForPrediction } from "@/lib/db/queries/rounds";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";

export const dynamic = "force-dynamic";

export default async function AddRoundPage() {
  const [nextRound, allRounds] = await Promise.all([
    getNextRoundNumberAction(),
    getAllRoundsForPrediction(),
  ]);

  return (
    <AppShell
      title="إدخال جولة جديدة"
      description="اختر العنصر الذي ظهر في الجولة الأخيرة"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* العمود الأيسر: نموذج الإدخال (ياخذ مساحتين) */}
        <div className="lg:col-span-2">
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

        {/* العمود الأيمن: التوقعات الثابتة */}
        <div className="lg:col-span-1">
          <Top5Panel allRounds={allRounds} targetRound={nextRound} />
        </div>

      </div>
    </AppShell>
  );
}