"use client";

import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { roundsToCsv } from "@/lib/export/csv";
import { downloadCsv } from "@/lib/export/download";
import type { Round } from "@/types";
import { Download } from "lucide-react";

export function ExportCsvButton({ rounds }: { rounds: Round[] }) {
  const { showToast } = useToast();

  const handleExport = () => {
    if (rounds.length === 0) {
      showToast("لا توجد جولات للتصدير", "warning");
      return;
    }

    try {
      const csv = roundsToCsv(rounds);
      const date = new Date().toISOString().slice(0, 10);
      downloadCsv(csv, `cat-predictor-rounds-${date}.csv`);
      showToast(`تم تصدير ${rounds.length} جولة`, "success");
    } catch (err) {
      console.error(err);
      showToast("فشل تصدير CSV", "error");
    }
  };

  return (
    <Button variant="ghost" size="sm" onClick={handleExport}>
      <Download className="h-4 w-4" />
      تصدير CSV
    </Button>
  );
}