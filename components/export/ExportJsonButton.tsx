"use client";

import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { buildBackup } from "@/lib/export/backup";
import { downloadJson } from "@/lib/export/download";
import type { Round, Prediction } from "@/types";
import { FileJson } from "lucide-react";

export function ExportJsonButton({
  rounds,
  predictions,
}: {
  rounds: Round[];
  predictions: Prediction[];
}) {
  const { showToast } = useToast();

  const handleExport = () => {
    if (rounds.length === 0) {
      showToast("لا توجد جولات للتصدير", "warning");
      return;
    }

    try {
      const backup = buildBackup(rounds, predictions);
      const date = new Date().toISOString().slice(0, 10);
      downloadJson(backup, `cat-predictor-backup-${date}.json`);
      showToast(`تم تصدير backup كامل`, "success");
    } catch (err) {
      console.error(err);
      showToast("فشل التصدير", "error");
    }
  };

  return (
    <Button variant="ghost" size="sm" onClick={handleExport}>
      <FileJson className="h-4 w-4" />
      تصدير JSON
    </Button>
  );
}