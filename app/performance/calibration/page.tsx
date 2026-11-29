import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatCard } from "@/components/ui/StatCard";
import { getAllRounds } from "@/lib/db/queries/rounds";
import { calculateCalibration } from "@/lib/backtesting/calibration";
import type { ItemSlug } from "@/config/items";
import { BarChart3, Target, TrendingDown, AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CalibrationPage() {
  const rounds = await getAllRounds();

  if (rounds.length < 20) {
    return (
      <AppShell title="Calibration" description="دقة الاحتمالات">
        <Card>
          <CardContent>
            <EmptyState
              icon={AlertTriangle}
              title="بيانات غير كافية"
              description="نحتاج 20 جولة على الأقل"
            />
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  const roundsForModel = rounds.map((r) => ({
    roundNumber: r.roundNumber,
    itemSlug: r.itemSlug as ItemSlug,
  }));

  const result = calculateCalibration(roundsForModel);

  // نحدد جودة الـ calibration
  const isWellCalibrated = result.expectedCalibrationError < 0.05;
  const calibrationQuality = 
    result.expectedCalibrationError < 0.03 ? "ممتاز" :
    result.expectedCalibrationError < 0.05 ? "جيد" :
    result.expectedCalibrationError < 0.10 ? "مقبول" : "ضعيف";

  return (
    <AppShell
      title="Calibration Chart"
      description={`دقة الاحتمالات على ${result.totalSamples} توقع`}
    >
      <div className="space-y-6">
        {/* إحصائيات سريعة */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Brier Score"
            value={result.brierScore.toFixed(4)}
            icon={TrendingDown}
            accent={result.brierScore < 0.1 ? "success" : "warning"}
            hint="أقل = أفضل"
          />
          <StatCard
            title="ECE (Calibration Error)"
            value={(result.expectedCalibrationError * 100).toFixed(2) + "%"}
            icon={Target}
            accent={isWellCalibrated ? "success" : "warning"}
            hint={calibrationQuality}
          />
          <StatCard
            title="عينات التحليل"
            value={result.totalSamples}
            icon={BarChart3}
            accent="primary"
            hint="توقع مختبر"
          />
          <StatCard
            title="عدد الـ Bins"
            value={result.bins.length}
            icon={BarChart3}
            accent="secondary"
            hint="نطاقات احتمالية"
          />
        </div>

        {/* Calibration Chart */}
        <Card>
          <CardHeader>
            <CardTitle>مقارنة الاحتمال المتوقع vs الفعلي</CardTitle>
            <CardDescription>
              كل نقطة = نطاق احتمالي. الخط المثالي = الاحتمال المتوقع = الفعلي.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative" dir="ltr">
              <div className="h-96 relative bg-white/[0.02] rounded-lg p-4 border border-white/10">
                {/* Grid */}
                {[0, 25, 50, 75, 100].map((p) => (
                  <div
                    key={p}
                    className="absolute left-0 right-0 border-t border-white/10"
                    style={{ bottom: `${(p / 100) * 100}%` }}
                  >
                    <span className="absolute -left-8 text-xs text-text-secondary -translate-y-1/2">
                      {p}%
                    </span>
                  </div>
                ))}
                {[0, 25, 50, 75, 100].map((p) => (
                  <div
                    key={p}
                    className="absolute top-0 bottom-0 border-l border-white/10"
                    style={{ left: `${(p / 100) * 100}%` }}
                  >
                    <span className="absolute -bottom-6 text-xs text-text-secondary -translate-x-1/2">
                      {p}%
                    </span>
                  </div>
                ))}

                {/* Line of perfect calibration */}
                <svg
                  className="absolute inset-0 pointer-events-none"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  style={{ margin: "16px", width: "calc(100% - 32px)", height: "calc(100% - 32px)" }}
                >
                  <line
                    x1="0"
                    y1="100"
                    x2="100"
                    y2="0"
                    stroke="#94A3B8"
                    strokeWidth="0.3"
                    strokeDasharray="2,2"
                  />
                </svg>

                {/* Data points */}
                <svg
                  className="absolute inset-0 pointer-events-none"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  style={{ margin: "16px", width: "calc(100% - 32px)", height: "calc(100% - 32px)" }}
                >
                  {result.bins.map((bin, idx) => (
                    <circle
                      key={idx}
                      cx={bin.predictedRate}
                      cy={100 - bin.actualRate}
                      r={Math.max(1.5, Math.min(4, bin.totalPredictions / 50))}
                      fill={isWellCalibrated ? "#22C55E" : "#F59E0B"}
                      opacity="0.8"
                    />
                  ))}
                </svg>
              </div>

              <div className="flex justify-between mt-4 text-xs text-text-secondary">
                <span>الاحتمال المتوقع (Predicted) →</span>
                <span>↑ الاحتمال الفعلي (Actual)</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* جدول تفصيلي */}
        <Card>
          <CardHeader>
            <CardTitle>التفاصيل لكل نطاق</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-secondary-background border-b border-white/10">
                  <tr className="text-right">
                    <th className="px-4 py-3 font-bold text-text-secondary">النطاق</th>
                    <th className="px-4 py-3 font-bold text-text-secondary text-center">عدد التوقعات</th>
                    <th className="px-4 py-3 font-bold text-text-secondary text-center">الاحتمال المتوقع</th>
                    <th className="px-4 py-3 font-bold text-text-secondary text-center">الاحتمال الفعلي</th>
                    <th className="px-4 py-3 font-bold text-text-secondary text-center">الفرق</th>
                  </tr>
                </thead>
                <tbody>
                  {result.bins.map((bin, idx) => {
                    const diff = Math.abs(bin.predictedRate - bin.actualRate);
                    const isClose = diff < 5;
                    
                    return (
                      <tr key={idx} className="border-b border-white/5 hover:bg-white/[0.02]">
                        <td className="px-4 py-3 text-text-primary font-bold">
                          {bin.rangeMin.toFixed(0)}% - {bin.rangeMax.toFixed(0)}%
                        </td>
                        <td className="px-4 py-3 text-center text-text-secondary">
                          {bin.totalPredictions}
                        </td>
                        <td className="px-4 py-3 text-center text-primary font-bold">
                          {bin.predictedRate.toFixed(1)}%
                        </td>
                        <td className="px-4 py-3 text-center text-accent font-bold">
                          {bin.actualRate.toFixed(1)}%
                        </td>
                        <td className={`px-4 py-3 text-center font-bold ${isClose ? "text-success" : "text-warning"}`}>
                          {diff.toFixed(1)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* تفسير النتائج */}
        <Card className={isWellCalibrated ? "border-success/30 bg-success/5" : "border-warning/30 bg-warning/5"}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className={`h-5 w-5 ${isWellCalibrated ? "text-success" : "text-warning"}`} />
              التفسير
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-text-secondary">
              {isWellCalibrated ? (
                <p>
                  ✅ <strong className="text-success">النموذج مُعاير بشكل جيد.</strong>{" "}
                  ECE = {(result.expectedCalibrationError * 100).toFixed(2)}% (أقل من 5%).
                  يعني لما النموذج يقول "احتمال 40%"، العنصر فعلاً يظهر بحوالي 40% من المرات.
                </p>
              ) : (
                <p>
                  ⚠️ <strong className="text-warning">النموذج غير مُعاير بشكل كامل.</strong>{" "}
                  ECE = {(result.expectedCalibrationError * 100).toFixed(2)}% (أكثر من 5%).
                  يعني الاحتمالات اللي بيعطيها النموذج ممكن تكون مبالغ فيها أو ناقصة.
                </p>
              )}
              <p>
                📊 <strong className="text-text-primary">Brier Score = {result.brierScore.toFixed(4)}</strong>{" "}
                (0 = مثالي، 1 = سيء جداً). أقل من 0.1 = أداء جيد.
              </p>
              <p>
                💡 <strong className="text-text-primary">كيف تقرأ الرسم:</strong>{" "}
                كلما كانت النقاط أقرب للخط المائل، كان النموذج أكثر دقة. النقاط البعيدة تعني أن الاحتمال المعلن لا يطابق الواقع.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}