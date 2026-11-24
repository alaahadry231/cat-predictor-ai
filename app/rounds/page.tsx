import { AppShell } from "@/components/layout/AppShell";
import { RoundsTable } from "@/components/rounds/RoundsTable";
import { getAllRounds } from "@/lib/db/queries/rounds";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { PlusCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function RoundsPage() {
  const rounds = await getAllRounds();

  return (
    <AppShell
      title="سجل الجولات"
      description={`إجمالي ${rounds.length} جولة مسجلة`}
    >
      <div className="space-y-4">
        <div className="flex justify-end">
          <Link href="/rounds/new">
            <Button size="sm">
              <PlusCircle className="h-4 w-4" />
              جولة جديدة
            </Button>
          </Link>
        </div>

        <RoundsTable rounds={rounds} />
      </div>
    </AppShell>
  );
}