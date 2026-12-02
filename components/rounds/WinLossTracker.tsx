"use client";

import { Card } from "@/components/ui/Card";
import { Trophy, XCircle, BarChart3 } from "lucide-react";

export interface WinLossTrackerProps {
  backtestWins: number;
  backtestLosses: number;
}

export function WinLossTracker({ backtestWins, backtestLosses }: WinLossTrackerProps) {
  return (
    <Card className="p-3 bg-card border-white/10 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-success" />
            <span className="text-sm font-bold text-text-primary">رابح:</span>
            <span className="text-lg font-bold text-success">{backtestWins}</span>
          </div>

          <div className="flex items-center gap-2">
            <XCircle className="h-4 w-4 text-danger" />
            <span className="text-sm font-bold text-text-primary">خاسر:</span>
            <span className="text-lg font-bold text-danger">{backtestLosses}</span>
          </div>
        </div>

        <div className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-text-secondary">
          <BarChart3 className="h-3 w-3" />
          من التحليل
        </div>
      </div>
    </Card>
  );
}