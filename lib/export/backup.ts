import type { Round } from "@/types";
import type { Prediction } from "@/types";

export interface BackupData {
  version: string;
  exportedAt: string;
  rounds: Round[];
  predictions: Prediction[];
}

/**
 * إنشاء Backup كامل
 */
export function buildBackup(
  rounds: Round[],
  predictions: Prediction[]
): BackupData {
  return {
    version: "1.0.0",
    exportedAt: new Date().toISOString(),
    rounds,
    predictions,
  };
}