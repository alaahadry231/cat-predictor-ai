import { GAME_ITEMS, ITEMS_BY_SLUG } from "@/config/items";
import type { ItemSlug } from "@/config/items";
import type { TransitionMatrix as TransitionMatrixType } from "@/lib/analytics/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export function TransitionMatrix({
  matrix,
}: {
  matrix: TransitionMatrixType;
}) {
  const isEmpty = matrix.totalTransitions === 0;

  // حساب أعلى قيمة للـ color intensity
  let maxValue = 0;
  for (const from of GAME_ITEMS) {
    for (const to of GAME_ITEMS) {
      const v = matrix.matrix[from.slug][to.slug];
      if (v > maxValue) maxValue = v;
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>🔄 مصفوفة الانتقالات</CardTitle>
        <CardDescription>
          {isEmpty
            ? "نحتاج جولتين على الأقل لحساب الانتقالات"
            : `إجمالي الانتقالات: ${matrix.totalTransitions} — الصف = العنصر السابق، العمود = العنصر التالي`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isEmpty ? (
          <p className="text-sm text-text-secondary text-center py-8">
            لا توجد بيانات كافية
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr>
                  <th className="p-2 text-right sticky right-0 bg-card z-10">
                    <span className="text-text-secondary font-bold text-xs">من ↓ / إلى →</span>
                  </th>
                  {GAME_ITEMS.map((to) => (
                    <th
                      key={to.slug}
                      className="p-2 text-center font-bold"
                      title={to.nameAr}
                    >
                      <span className="text-xl">{to.emoji}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {GAME_ITEMS.map((from) => (
                  <tr key={from.slug} className="border-t border-white/5">
                    <td className="p-2 text-right sticky right-0 bg-card z-10">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{from.emoji}</span>
                        <span className="text-text-primary font-bold whitespace-nowrap">
                          {from.nameAr}
                        </span>
                      </div>
                    </td>
                    {GAME_ITEMS.map((to) => {
                      const count = matrix.matrix[from.slug][to.slug];
                      const intensity = maxValue > 0 ? count / maxValue : 0;

                      return (
                        <td
                          key={to.slug}
                          className={cn(
                            "p-2 text-center transition-colors",
                            count > 0 ? "font-bold text-text-primary" : "text-text-secondary/30"
                          )}
                          style={{
                            backgroundColor:
                              count > 0
                                ? `rgba(124, 58, 237, ${intensity * 0.6})`
                                : undefined,
                          }}
                          title={`${from.nameAr} → ${to.nameAr}: ${count}`}
                        >
                          {count > 0 ? count : "·"}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}