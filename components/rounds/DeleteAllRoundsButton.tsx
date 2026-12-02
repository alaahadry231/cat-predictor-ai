"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { deleteAllRoundsAction } from "@/lib/actions/rounds";
import { Trash2, AlertTriangle } from "lucide-react";

export function DeleteAllRoundsButton({ roundsCount }: { roundsCount: number }) {
  const { showToast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [step, setStep] = useState<0 | 1 | 2>(0);

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteAllRoundsAction();
      if (result.success) {
        showToast(`✅ تم حذف ${result.data.deleted} جولة`, "success");
        setStep(0);
        router.refresh();
      } else {
        showToast(result.error, "error");
      }
    });
  };

  return (
    <>
      <Button
        variant="danger"
        size="sm"
        onClick={() => setStep(1)}
        disabled={roundsCount === 0}
      >
        <Trash2 className="h-4 w-4" />
        حذف كل الجولات ({roundsCount})
      </Button>

      {/* خطوة 1: تأكيد أول */}
      <ConfirmDialog
        open={step === 1}
        onClose={() => setStep(0)}
        onConfirm={() => setStep(2)}
        title="⚠️ تحذير: حذف كل الجولات"
        description={`سيتم حذف ${roundsCount} جولة نهائياً. لا يمكن التراجع عن هذا الإجراء.`}
        confirmText="نعم، متأكد"
        cancelText="إلغاء"
        variant="danger"
      />

      {/* خطوة 2: تأكيد مزدوج (إجباري) */}
      {step === 2 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => !isPending && setStep(0)}
          />
          <div className="relative bg-card border border-danger/30 rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="rounded-full bg-danger/10 p-3 border border-danger/30">
                <AlertTriangle className="h-6 w-6 text-danger" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-danger">
                  تأكيد نهائي
                </h3>
                <p className="text-sm text-text-secondary">
                  اضغط "تأكيد الحذف" للمتابعة
                </p>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-danger/10 border border-danger/20 mb-4">
              <p className="text-xs text-text-secondary leading-relaxed">
                <strong className="text-danger">تحذير:</strong> سيتم حذف{" "}
                <strong className="text-text-primary">{roundsCount} جولة</strong>{" "}
                وكل التوقعات المرتبطة بها. هذا الإجراء <strong>لا يمكن التراجع عنه</strong>.
              </p>
            </div>

            <div className="flex gap-2">
              <Button
                variant="ghost"
                onClick={() => setStep(0)}
                disabled={isPending}
                className="flex-1"
              >
                إلغاء
              </Button>
              <Button
                variant="danger"
                onClick={handleDelete}
                isLoading={isPending}
                className="flex-1"
              >
                <Trash2 className="h-4 w-4" />
                تأكيد الحذف
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}