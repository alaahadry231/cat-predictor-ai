"use client";

import { useState, useTransition } from "react";
import { ItemPicker } from "./ItemPicker";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { saveRoundAction } from "@/lib/actions/rounds";
import type { ItemSlug } from "@/config/items";
import { Save, RotateCcw, Zap, ListChecks } from "lucide-react";
import { ITEMS_BY_SLUG } from "@/config/items";
import { generateTop5Prediction } from "@/lib/prediction/ensemble";

export interface AddRoundFormProps {
  nextRoundNumber: number;
  allRounds: Array<{ roundNumber: number; itemSlug: ItemSlug }>;
}

export function AddRoundForm({ nextRoundNumber, allRounds }: AddRoundFormProps) {
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [selected, setSelected] = useState<ItemSlug | null>(null);
  const [notes, setNotes] = useState("");
  const [quickMode, setQuickMode] = useState(false);
  const [currentRound, setCurrentRound] = useState(nextRoundNumber);

  const handleSubmit = () => {
    if (!selected) {
      showToast("اختر عنصراً أولاً", "warning");
      return;
    }

    const formData = new FormData();
    formData.set("itemSlug", selected);
    formData.set("notes", notes);

    startTransition(async () => {
      const result = await saveRoundAction(formData);

      if (result.success) {
        showToast(
          `✅ تم حفظ الجولة #${result.data.roundNumber} — ${ITEMS_BY_SLUG[selected].nameAr}`,
          "success"
        );

        setCurrentRound(result.data.roundNumber + 1);
        setSelected(null);
        setNotes("");
      } else {
        showToast(result.error, "error");
      }
    });
  };

  // 🔥 الزر الجديد: يعرض التوقعات فقط، بدون حفظ
  const handleShowTop5 = () => {
    if (allRounds.length < 2) {
      showToast("نحتاج جولتين على الأقل لتوليد التوقعات", "warning");
      return;
    }

    try {
      const top5 = generateTop5Prediction({ rounds: allRounds });
      const all = [...top5.vegetables, ...top5.meats];
      
      const list = all
        .map(
          (item) =>
            `${ITEMS_BY_SLUG[item.slug].emoji} ${ITEMS_BY_SLUG[item.slug].nameAr}`
        )
        .join(" ، ");

      showToast(`التوقعات المقترحة (3 خضار + 2 لحوم): ${list}`, "info", 8000);
    } catch (err) {
      console.error(err);
      showToast("حدث خطأ أثناء توليد التوقعات", "error");
    }
  };

  const handleReset = () => {
    setSelected(null);
    setNotes("");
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
              سيتم إنشاء رقم الجولة تلقائياً
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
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

          {/* زر عرض التوقعات الخمسة */}
          <button
            type="button"
            onClick={handleShowTop5}
            disabled={isPending || allRounds.length < 2}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-all bg-primary/15 border-primary/30 text-primary hover:bg-primary/25 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ListChecks className="h-4 w-4" />
            عرض توقع الـ 5
          </button>
        </div>
      </div>

      {/* اختيار العنصر */}
      <div>
        <label className="block text-sm font-bold text-text-primary mb-3">
          العنصر الذي ظهر في الجولة
        </label>
        <ItemPicker
          selected={selected}
          onSelect={setSelected}
          disabled={isPending}
        />
      </div>

      {/* ملاحظات (اختيارية) */}
      {!quickMode && (
        <div>
          <label className="block text-sm font-bold text-text-primary mb-3">
            ملاحظات <span className="text-text-secondary font-normal">(اختياري)</span>
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder="أي ملاحظات إضافية عن الجولة..."
            className="w-full rounded-xl border border-white/10 bg-card p-3 text-sm text-text-primary placeholder:text-text-secondary/50 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
          />
          <p className="text-xs text-text-secondary mt-1">
            {notes.length}/500
          </p>
        </div>
      )}

      {/* أزرار التحكم */}
      <div className="flex gap-3">
        <Button
          onClick={handleSubmit}
          isLoading={isPending}
          disabled={!selected}
          className="flex-1"
          size="lg"
        >
          <Save className="h-5 w-5" />
          حفظ الجولة #{currentRound}
        </Button>

        <Button
          variant="ghost"
          onClick={handleReset}
          disabled={isPending || !selected}
          size="lg"
        >
          <RotateCcw className="h-4 w-4" />
          مسح
        </Button>
      </div>
    </div>
  );
}