import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { getAllRounds } from "@/lib/db/queries/rounds";
import { findPatterns, findCycles } from "@/lib/analytics/patterns";
import { ITEMS_BY_SLUG } from "@/config/items";
import type { ItemSlug } from "@/config/items";
import { Repeat, TrendingUp, AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PatternsPage() {
  const rounds = await getAllRounds();

  if (rounds.length < 10) {
    return (
      <AppShell title="الأنماط" description="اكتشاف الأنماط المتكررة">
        <Card>
          <CardContent>
            <EmptyState
              icon={AlertTriangle}
              title="بيانات غير كافية"
              description="نحتاج 10 جولات على الأقل لاكتشاف الأنماط"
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

  const patterns = findPatterns(roundsForModel, 2);
  const cycles = findCycles(roundsForModel);

  return (
    <AppShell
      title="الأنماط"
      description={`اكتشاف الأنماط المتكررة من ${rounds.length} جولة`}
    >
      <div className="space-y-6">
        {/* الأنماط المتكررة */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Repeat className="h-5 w-5 text-primary" />
              الأنماط المتكررة (Top 20)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {patterns.length === 0 ? (
              <p className="text-sm text-text-secondary text-center py-6">
                لا توجد أنماط متكررة كافية (تحتاج نمط يظهر مرتين على الأقل)
              </p>
            ) : (
              <div className="space-y-2">
                {patterns.slice(0, 20).map((pattern, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] border border-white/5"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="neutral">#{idx + 1}</Badge>
                      {pattern.sequence.map((slug, i) => {
                        const item = ITEMS_BY_SLUG[slug];
                        return (
                          <span key={i} className="flex items-center gap-1">
                            <span className="text-lg">{item.emoji}</span>
                            <span className="text-xs text-text-secondary">
                              {item.nameAr}
                            </span>
                            {i < pattern.sequence.length - 1 && (
                              <span className="text-text-secondary mx-1">→</span>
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
                      <span className="text-text-secondary">
                        {pattern.occurrences} مرة
                      </span>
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
              <p className="text-sm text-text-secondary text-center py-6">
                لا توجد دورات واضحة (يحتاج العنصر يظهر 5+ مرات)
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
                        <Badge variant="primary">
                          كل {cycle.cycleLength} جولة
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-text-secondary">
                          {cycle.occurrences} دورة
                        </span>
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
      </div>
    </AppShell>
  );
}