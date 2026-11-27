"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { validateBackupJson, type ParsedBackup } from "@/lib/export/import-validation";
import { parseCsvRounds, type CsvRoundRow } from "@/lib/export/csv-import";
import { importRoundsAction, importRoundsFromCsvAction } from "@/lib/actions/import";
import { Upload, FileText, FileJson } from "lucide-react";

type PendingImport =
  | { type: "json"; data: ParsedBackup }
  | { type: "csv"; data: CsvRoundRow[]; errorCount: number };

export function ImportButton() {
  const jsonRef = useRef<HTMLInputElement>(null);
  const csvRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pending, setPending] = useState<PendingImport | null>(null);

  const resetFileInputs = () => {
    if (jsonRef.current) jsonRef.current.value = "";
    if (csvRef.current) csvRef.current.value = "";
  };

  const handleJsonChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const result = validateBackupJson(json);

      if (!result.success) {
        showToast(result.error, "error");
        return;
      }

      setPending({ type: "json", data: result.data });
      showToast(`JSON: ${result.data.rounds.length} جولة — اضغط استيراد`, "info");
    } catch (err) {
      showToast("ملف JSON غير صالح", "error");
      console.error(err);
    } finally {
      resetFileInputs();
    }
  };

  const handleCsvChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const result = parseCsvRounds(text);

      if (!result.success) {
        showToast(result.error, "error");
        return;
      }

      setPending({
        type: "csv",
        data: result.rows,
        errorCount: result.errors.length,
      });
      showToast(
        `CSV: ${result.rows.length} جولة${result.errors.length > 0 ? ` (${result.errors.length} خطأ)` : ""}`,
        "info"
      );
    } catch (err) {
      showToast("ملف CSV غير صالح", "error");
      console.error(err);
    } finally {
      resetFileInputs();
    }
  };

  const handleConfirm = () => {
    if (!pending) return;

    startTransition(async () => {
      let imported = 0;
      let skipped = 0;

      if (pending.type === "json") {
        const result = await importRoundsAction(pending.data);
        imported = result.imported;
        skipped = result.skipped;
      } else {
        const result = await importRoundsFromCsvAction(pending.data);
        imported = result.imported;
        skipped = result.skipped;
      }

      showToast(
        `✅ استيراد: ${imported} جديد، ${skipped} مكرر/خطأ`,
        imported > 0 ? "success" : "warning"
      );
      setPending(null);
      router.refresh();
    });
  };

  const getPendingCount = () => {
    if (!pending) return 0;
    return pending.type === "json" ? pending.data.rounds.length : pending.data.length;
  };

  return (
    <>
      <input
        ref={jsonRef}
        type="file"
        accept=".json,application/json"
        onChange={handleJsonChange}
        className="hidden"
      />
      <input
        ref={csvRef}
        type="file"
        accept=".csv,text/csv"
        onChange={handleCsvChange}
        className="hidden"
      />

      {pending ? (
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/10 border border-primary/30">
          <span className="text-xs text-text-primary">
            {pending.type === "json" ? "JSON" : "CSV"}: {getPendingCount()} جولة
          </span>
          <Button
            variant="primary"
            size="sm"
            onClick={handleConfirm}
            isLoading={isPending}
          >
            <Upload className="h-4 w-4" />
            استيراد
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPending(null)}
            disabled={isPending}
          >
            إلغاء
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => jsonRef.current?.click()}
          >
            <FileJson className="h-4 w-4" />
            استيراد JSON
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => csvRef.current?.click()}
          >
            <FileText className="h-4 w-4" />
            استيراد CSV
          </Button>
        </div>
      )}
    </>
  );
}