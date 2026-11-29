import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { getAllRounds } from "@/lib/db/queries/rounds";
import { findPatterns, findCycles } from "@/lib/analytics/patterns";
import { generateTop5Prediction } from "@/lib/prediction/ensemble";
import { ITEMS_BY_SLUG } from "@/config/items";
import type { ItemSlug } from "@/config/items";
import {
  Brain,
  Lightbulb,
  TrendingUp,
  Repeat,
  Target,
  Sparkles,
  AlertCircle,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SmartInsightsPage() {
  const rounds = await getAllRounds();

  if (rounds.length < 20) {
    return (
      <AppShell title="التنبؤ الذكي" description="تحليل ذكي متقدم">
        <Card>
          <CardContent>
            <EmptyState
              icon={Brain}
              title="بيانات غير كافية"
              description="نحتاج 20 جولة على الأقل لتحليل ذكي"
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

  const top5 = generateTop5Prediction({ rounds: roundsForModel });
  const patterns = findPatterns(roundsForModel, 2).slice(0, 5);
  const cycles = findCycles(roundsForModel).slice(0, 5);

  const nextRoundNumber = (rounds[0]?.roundNumber ?? 0) + 1;
  const allTop5 = [...top5.vegetables, ...top5.meats];

  return (
    <AppShell
      title="التنبؤ الذكي"
      description={`تحليل ذكي مبني على ${rounds.length} جولة`}
    >
      <div className="space-y-6">
        {/* توقع الجولة القادمة */}
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              توقع الجولة #{nextRoundNumber}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {allTop5.map((item, idx) => {
                const gi = ITEMS_BY_SLUG[item.slug];
                return (
                  <div
                    key={item.slug}
                    className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white/[0.04] border border-white/10"
                  >
                    <div className="text-xs text-text-secondary">#{idx + 1}</div>
                    <span className="text-3xl">{gi.emoji}</span>
                    <span className="text-sm font-bold text-text-primary">
                      {gi.nameAr}
                    </span>
                    <span className="text-xs text-accent font-bold">
                      {(item.probability * 100).toFixed(1)}%
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* أفضل الأنماط */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Repeat className="h-5 w-5 text-secondary" />
              أفضل 5 أنماط متكررة
            </CardTitle>
          </CardHeader>
          <CardContent>
            {patterns.length === 0 ? (
              <p className="text-sm text-text-secondary text-center py-4">
                لا توجد أنماط متكررة كافية
              </p>
            ) : (
              <div className="space-y-2">
                {patterns.map((pattern, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] border border-white/5"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      {pattern.sequence.map((slug, i) => {
                        const item = ITEMS_BY_SLUG[slug];
                        return (
                          <span key={i} className="flex items-center gap-1">
                            <span className="text-lg">{item.emoji}</span>
                            {i < pattern.sequence.length - 1 && (
                              <span className="text-text-secondary mx-0.5">→</span>
                            )}
                          </span>
                        );
                      })}
                      {pattern.nextItem && (
                        <>
                          <span className="text-text-secondary mx-1">→</span>
                          <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-success/10 border border-success/30">
                            <span className="text-lg">
                              {ITEMS_BY_SLUG[pattern.nextItem].emoji}
                            </span>
                            <span className="text-xs font-bold text-success">
                              {ITEMS_BY_SLUG[pattern.nextItem].nameAr}
                            </span>
                          </span>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-text-secondary">{pattern.occurrences} مرة</span>
                      <span className="font-bold text-accent">
                        {(pattern.probability * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* الدورات */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-accent" />
              الدورات الزمنية
            </CardTitle>
          </CardHeader>
          <CardContent>
            {cycles.length === 0 ? (
              <p className="text-sm text-text-secondary text-center py-4">
                لا توجد دورات واضحة
              </p>
            ) : (
              <div className="space-y-2">
                {cycles.map((cycle, idx) => {
                  const item = ITEMS_BY_SLUG[cycle.item];
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] border border-white/5"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{item.emoji}</span>
                        <span className="text-sm font-bold text-text-primary">
                          {item.nameAr}
                        </span>
                        <Badge variant="primary">كل {cycle.cycleLength} جولة</Badge>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-text-secondary">{cycle.occurrences} دورة</span>
                        <span className="font-bold text-success">
                          {(cycle.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* نصائح ذكية */}
        <Card className="border-warning/30 bg-warning/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-warning" />
              نصائح ذكية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm text-text-secondary">
              <div className="flex gap-2 items-start">
                <Target className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <p>
                  <strong className="text-text-primary">أقوى توقع:</strong>{" "}
                  {ITEMS_BY_SLUG[allTop5[0].slug].nameAr} بنسبة{" "}
                  {(allTop5[0].probability * 100).toFixed(1)}%. هذا العنصر يظهر
                  كثيراً في الفترات الأخيرة.
                </p>
              </div>

              {cycles.length > 0 && (
                <div className="flex gap-2 items-start">
                  <Repeat className="h-4 w-4 text-success shrink-0 mt-0.5" />
                  <p>
                    <strong className="text-text-primary">دورة قوية:</strong>{" "}
                    {ITEMS_BY_SLUG[cycles[0].item].nameAr} يظهر كل{" "}
                    {cycles[0].cycleLength} جولات تقريباً. راقب ظهوره القادم!
                  </p>
                </div>
              )}

              {patterns.length > 0 && patterns[0].probability > 0.5 && (
                <div className="flex gap-2 items-start">
                  <TrendingUp className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                  <p>
                    <strong className="text-text-primary">نمط قوي:</strong>{" "}
                    بعد{" "}
                    {patterns[0].sequence
                      .map((s) => ITEMS_BY_SLUG[s].nameAr)
                      .join(" → ")}{" "}
                    يظهر{" "}
                    {patterns[0].nextItem &&
                      ITEMS_BY_SLUG[patterns[0].nextItem].nameAr}{" "}
                    بنسبة {(patterns[0].probability * 100).toFixed(0)}%!
                  </p>
                </div>
              )}

              <div className="flex gap-2 items-start">
                <AlertCircle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
                <p>
                  <strong className="text-text-primary">تنبيه:</strong> هذه
                  التوقعات احتمالية وليست مؤكدة. اللعبة قد تحتوي على عشوائية.
                  استخدم التوقعات كأداة مساعدة، وليس كضمان.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}