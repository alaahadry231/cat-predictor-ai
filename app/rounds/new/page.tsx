import { AppShell } from "@/components/layout/AppShell";
import { AddRoundForm } from "@/components/rounds/AddRoundForm";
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
      <div className="max-w-3xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>تسجيل نتيجة الجولة</CardTitle>
            <CardDescription>
              كل جولة = عنصر واحد. سيتم إنشاء رقم الجولة تلقائياً.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AddRoundForm nextRoundNumber={nextRound} allRounds={allRounds} />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}