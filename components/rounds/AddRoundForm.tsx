"use client";

import { useState, useTransition } from "react";
import { ItemPicker } from "./ItemPicker";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { saveRoundAction } from "@/lib/actions/rounds";
import type { ItemSlug } from "@/config/items";
import { RotateCcw, Zap, FileText } from "lucide-react";
import { ITEMS_BY_SLUG } from "@/config/items";
import { useRouter } from "next/navigation";

export interface AddRoundFormProps {
  nextRoundNumber: number;
}

export function AddRoundForm({ nextRoundNumber }: AddRoundFormProps) {
  const { showToast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [selected, setSelected] = useState<ItemSlug | null>(null);
  const [notes, setNotes] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  const [quickMode, setQuickMode] = useState(false);
  const [currentRound, setCurrentRound] = useState(nextRoundNumber);

  // 🔥 حفظ فوري عند اختيار العنصر
  const handleSelectAndSave = (slug: ItemSlug) => {
    if (isPending) return;

    // نحفظ الاختيار مؤقتاً
    setSelected(slug);

    const formData = new FormData();
    formData.set("itemSlug", slug);
    formData.set("notes", notes);

    startTransition(async () => {
      const result = await saveRoundAction(formData);

      if (result.success) {
        // ✅ قراءة التوقعات السابقة والمقارنة
        const lastPredictions = JSON.parse(
          localStorage.getItem("cat-predictor-last-predictions") || "[]"
        );
        const isPredicted = lastPredictions.includes(slug);

        // إرسال الحدث للمكون WinLossTracker
        window.dispatchEvent(
          new CustomEvent("round-result", { detail: { isPredicted } })
        );

        showToast(
          `✅ تم حفظ الجولة #${result.data.roundNumber} — ${ITEMS_BY_SLUG[slug].nameAr}`,
          "success"
        );

        setCurrentRound(result.data.roundNumber + 1);
        setSelected(null);
        setNotes("");
        setShowNotes(false);

        // تحديث الصفحة عشان التوقعات تتحدث فوراً
        router.refresh();
      } else {
        showToast(result.error, "error");
        setSelected(null);
      }
    });
  };

  const handleReset = () => {
    setSelected(null);
    setNotes("");
    setShowNotes(false);
  };

  return (
    <div className="space-y-6">
      {/* شريط التحكم */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-card border border-white/10">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/15 p-2 border border-primary/20">
            <span className="text-2xl font-bold text-primary">
              #{currentRound}
            </span>
          </div>
          <div>
            <p className="text-sm font-bold text-text-primary">
              الجولة القادمة
            </p>
            <p className="text-xs text-text-secondary">
              اضغط على العنصر لحفظ الجولة فوراً
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowNotes(!showNotes)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-all ${
              showNotes
                ? "bg-accent/15 border-accent/30 text-accent"
                : "bg-white/5 border-white/10 text-text-secondary hover:text-text-primary"
            }`}
          >
            <FileText className="h-4 w-4" />
            {showNotes ? "إخفاء الملاحظات" : "إضافة ملاحظات"}
          </button>

          <button
            type="button"
            onClick={() => setQuickMode(!quickMode)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-all ${
              quickMode
                ? "bg-accent/15 border-accent/30 text-accent"
                : "bg-white/5 border-white/10 text-text-secondary hover:text-text-primary"
            }`}
          >
            <Zap className="h-4 w-4" />
            {quickMode ? "الوضع السريع مفعّل" : "الوضع السريع"}
          </button>
        </div>
      </div>

      {/* ملاحظات (اختيارية) */}
      {showNotes && (
        <div>
          <label className="block text-sm font-bold text-text-primary mb-3">
            ملاحظات <span className="text-text-secondary font-normal">(اختياري)</span>
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={500}
            rows={2}
            placeholder="أي ملاحظات إضافية عن الجولة..."
            className="w-full rounded-xl border border-white/10 bg-card p-3 text-sm text-text-primary placeholder:text-text-secondary/50 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
          />
          <p className="text-xs text-text-secondary mt-1">
            {notes.length}/500
          </p>
        </div>
      )}

      {/* اختيار العنصر - الضغط يحفظ فوراً */}
      <div>
        <label className="block text-sm font-bold text-text-primary mb-3">
          اختر العنصر الذي ظهر (سيتم الحفظ فوراً)
        </label>
        <ItemPicker
          selected={selected}
          onSelect={handleSelectAndSave}
          disabled={isPending}
        />
      </div>

      {/* أزرار التحكم */}
      <div className="flex gap-3">
        <Button
          variant="ghost"
          onClick={handleReset}
          disabled={isPending || !selected}
          size="lg"
          className="w-full"
        >
          <RotateCcw className="h-4 w-4" />
          مسح
        </Button>
      </div>

      {/* مؤشر التحميل */}
      {isPending && (
        <div className="text-center text-sm text-text-secondary">
          جاري الحفظ...
        </div>
      )}
    </div>
  );
}