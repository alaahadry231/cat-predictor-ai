"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Trophy, XCircle, RotateCcw, BarChart3 } from "lucide-react";

export function WinLossTracker() {
  const [wins, setWins] = useState(0);
  const [losses, setLosses] = useState(0);

  // تحميل القيم من localStorage عند التشغيل
  useEffect(() => {
    const savedWins = localStorage.getItem("cat-predictor-wins");
    const savedLosses = localStorage.getItem("cat-predictor-losses");
    if (savedWins) setWins(parseInt(savedWins, 10));
    if (savedLosses) setLosses(parseInt(savedLosses, 10));
  }, []);

  // استقبال الحدث من AddRoundForm (لما تسجل يدوي)
  useEffect(() => {
    const handleRoundResult = (event: Event) => {
      const customEvent = event as CustomEvent;
      const { isPredicted } = customEvent.detail;

      if (isPredicted) {
        setWins((prev) => {
          const newVal = prev + 1;
          localStorage.setItem("cat-predictor-wins", newVal.toString());
          return newVal;
        });
      } else {
        setLosses((prev) => {
          const newVal = prev + 1;
          localStorage.setItem("cat-predictor-losses", newVal.toString());
          return newVal;
        });
      }
    };

    window.addEventListener("round-result", handleRoundResult);
    return () => window.removeEventListener("round-result", handleRoundResult);
  }, []);

  const handleReset = () => {
    setWins(0);
    setLosses(0);
    localStorage.setItem("cat-predictor-wins", "0");
    localStorage.setItem("cat-predictor-losses", "0");
  };

  return (
    <Card className="p-3 bg-card border-white/10 space-y-2">
      {/* الجزء العلوي: الإحصائيات اليدوية */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-success" />
            <span className="text-sm font-bold text-text-primary">رابح:</span>
            <span className="text-lg font-bold text-success">{wins}</span>
          </div>

          <div className="flex items-center gap-2">
            <XCircle className="h-4 w-4 text-danger" />
            <span className="text-sm font-bold text-text-primary">خاسر:</span>
            <span className="text-lg font-bold text-danger">{losses}</span>
          </div>
        </div>

        <button
          onClick={handleReset}
          className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-text-secondary hover:text-text-primary hover:bg-white/5 transition-colors"
        >
          <RotateCcw className="h-3 w-3" />
          تصفير
        </button>
      </div>
    </Card>
  );
}