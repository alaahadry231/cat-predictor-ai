import { AppShell } from "@/components/layout/AppShell";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  History,
  Sparkles,
  TrendingUp,
  Target,
  Inbox,
} from "lucide-react";

export default function DashboardPage() {
  return (
    <AppShell
      title="لوحة التحكم"
      description="نظرة عامة على حالة التحليل والتوقعات"
    >
      <div className="space-y-6">
        {/* بطاقات الإحصائيات */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="إجمالي الجولات"
            value={0}
            icon={History}
            accent="primary"
            hint="لا توجد جولات بعد"
          />
          <StatCard
            title="التوقعات"
            value={0}
            icon={Sparkles}
            accent="secondary"
            hint="لم يتم إنشاء توقعات"
          />
          <StatCard
            title="الدقة التاريخية"
            value="—"
            icon={TrendingUp}
            accent="success"
            hint="بيانات غير كافية"
          />
          <StatCard
            title="أكثر عنصر ظهورًا"
            value="—"
            icon={Target}
            accent="warning"
            hint="ابدأ بتسجيل الجولات"
          />
        </div>

        {/* حالة فارغة */}
        <Card>
          <CardHeader>
            <CardTitle>التوقع القادم</CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={Inbox}
              title="لا توجد توقعات بعد"
              description="ابدأ بتسجيل أول جولة عشان نتمكن من بناء التحليلات والتوقعات."
            />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}