import { AppShell } from "@/components/layout/AppShell";
import { RoundsTable } from "@/components/rounds/RoundsTable";
import { ExportCsvButton } from "@/components/export/ExportButtons";
import { ExportJsonButton } from "@/components/export/ExportJsonButton";
import { ImportButton } from "@/components/export/ImportButton";
import { DeleteAllRoundsButton } from "@/components/rounds/DeleteAllRoundsButton";
import { getAllRounds } from "@/lib/db/queries/rounds";
import { getAllPredictions } from "@/lib/db/queries/predictions";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { PlusCircle, BarChart3 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function RoundsPage() {
  const [rounds, predictions] = await Promise.all([
    getAllRounds(),
    getAllPredictions(100),
  ]);

  return (
    <AppShell
      title="سجل الجولات"
      description={`إجمالي ${rounds.length} جولة مسجلة`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <ExportCsvButton rounds={rounds} />
            <ExportJsonButton rounds={rounds} predictions={predictions} />
            <ImportButton />
            <Link href="/rounds/analysis">
              <Button variant="ghost" size="sm">
                <BarChart3 className="h-4 w-4" />
                تحليل الأداء
              </Button>
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <DeleteAllRoundsButton roundsCount={rounds.length} />
            <Link href="/rounds/new">
              <Button size="sm">
                <PlusCircle className="h-4 w-4" />
                جولة جديدة
              </Button>
            </Link>
          </div>
        </div>

        <RoundsTable rounds={rounds} />
      </div>
    </AppShell>
  );
}