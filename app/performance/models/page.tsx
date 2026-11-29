import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { getAllRounds } from "@/lib/db/queries/rounds";
import { compareAllModels } from "@/lib/backtesting/model-comparison";
import type { ItemSlug } from "@/config/items";
import { BarChart3, Trophy, AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ModelComparisonPage() {
  const rounds = await getAllRounds();

  if (rounds.length < 20) {
    return (
      <AppShell title="مقارنة النماذج" description="أداء كل نموذج">
        <Card>
          <CardContent>
            <EmptyState
              icon={AlertTriangle}
              title="بيانات غير كافية"
              description="نحتاج 20 جولة على الأقل لمقارنة النماذج"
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

  const results = compareAllModels(roundsForModel);
  const sorted = [...results].sort((a, b) => b.hitRate - a.hitRate);

  return (
    <AppShell
      title="مقارنة النماذج"
      description={`تحليل أداء 6 نماذج على ${rounds.length} جولة`}
    >
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-warning" />
              ترتيب النماذج حسب الدقة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {sorted.map((m, idx) => {
                const isBest = idx === 0;
                return (
                  <div
                    key={m.modelName}
                    className={`flex items-center gap-3 p-4 rounded-xl border ${
                      isBest
                        ? "bg-success/10 border-success/30"
                        : "bg-white/[0.02] border-white/5"
                    }`}
                  >
                    <div
                      className={`flex items-center justify-center w-8 h-8 rounded-lg font-bold text-sm ${
                        isBest
                          ? "bg-success text-white"
                          : "bg-white/5 text-text-secondary"
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-text-primary">
                        {m.modelName}
                        {isBest && (
                          <span className="mr-2 text-xs text-success">
                            ✅ الأفضل
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-text-secondary mt-0.5">
                        {m.hits} إصابة من {m.total} جولة
                      </p>
                    </div>
                    <div className="text-left">
                      <p
                        className={`text-2xl font-bold ${
                          isBest ? "text-success" : "text-text-primary"
                        }`}
                      >
                        {(m.hitRate * 100).toFixed(2)}%
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              ملخص التحليل
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-text-secondary">
              <p>
                🏆 <strong className="text-text-primary">الأفضل:</strong>{" "}
                {sorted[0].modelName} بدقة {(sorted[0].hitRate * 100).toFixed(2)}%
              </p>
              <p>
                📉 <strong className="text-text-primary">الأضعف:</strong>{" "}
                {sorted[sorted.length - 1].modelName} بدقة{" "}
                {(sorted[sorted.length - 1].hitRate * 100).toFixed(2)}%
              </p>
              <p>
                📊 <strong className="text-text-primary">الفرق:</strong>{" "}
                {((sorted[0].hitRate - sorted[sorted.length - 1].hitRate) * 100).toFixed(
                  2
                )}
                % بين الأول والأخير
              </p>
              <p className="pt-2 border-t border-white/10 mt-2">
                💡 <strong className="text-text-primary">التوصية:</strong>{" "}
                {sorted[0].hitRate > 0.35
                  ? `النموذج "${sorted[0].modelName}" يعمل بشكل جيد. يمكن الاعتماد عليه كأساس للـ Ensemble.`
                  : "كل النماذج أداؤها ضعيف. اللعبة قد تكون عشوائية."}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}