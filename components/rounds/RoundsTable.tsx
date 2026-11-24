"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ITEMS_BY_SLUG } from "@/config/items";
import type { Round } from "@/types";
import { formatDateAr } from "@/lib/utils";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { deleteRoundAction } from "@/lib/actions/rounds";
import { Trash2, FileText, Hash } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RoundsTableProps {
  rounds: Round[];
}

export function RoundsTable({ rounds }: RoundsTableProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [deleteTarget, setDeleteTarget] = useState<Round | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);

    const formData = new FormData();
    formData.set("id", deleteTarget.id);

    const result = await deleteRoundAction(formData);
    setIsDeleting(false);

    if (result.success) {
      showToast(`تم حذف الجولة #${deleteTarget.roundNumber}`, "success");
      setDeleteTarget(null);
      router.refresh();
    } else {
      showToast(result.error, "error");
    }
  };

  if (rounds.length === 0) {
    return (
      <Card className="p-12 text-center">
        <Hash className="h-12 w-12 text-text-secondary/50 mx-auto mb-4" />
        <p className="text-text-secondary">لا توجد جولات مسجلة بعد</p>
      </Card>
    );
  }

  return (
    <>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary-background border-b border-white/10">
              <tr className="text-right">
                <th className="px-4 py-3 font-bold text-text-secondary w-20">
                  #
                </th>
                <th className="px-4 py-3 font-bold text-text-secondary">
                  العنصر
                </th>
                <th className="px-4 py-3 font-bold text-text-secondary hidden md:table-cell">
                  الملاحظات
                </th>
                <th className="px-4 py-3 font-bold text-text-secondary hidden sm:table-cell">
                  التاريخ
                </th>
                <th className="px-4 py-3 font-bold text-text-secondary w-20 text-center">
                  إجراء
                </th>
              </tr>
            </thead>
            <tbody>
              {rounds.map((round) => {
                const item = ITEMS_BY_SLUG[round.itemSlug];
                return (
                  <tr
                    key={round.id}
                    className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-4 py-3">
                      <Badge variant="neutral">#{round.roundNumber}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{item.emoji}</span>
                        <span className="font-bold text-text-primary">
                          {item.nameAr}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      {round.notes ? (
                        <div className="flex items-center gap-1.5 text-text-secondary">
                          <FileText className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate max-w-xs">
                            {round.notes}
                          </span>
                        </div>
                      ) : (
                        <span className="text-text-secondary/40">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell text-text-secondary text-xs">
                      {formatDateAr(round.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center">
                        <button
                          onClick={() => setDeleteTarget(round)}
                          className={cn(
                            "rounded-lg p-2 transition-colors",
                            "text-danger/60 hover:text-danger hover:bg-danger/10"
                          )}
                          aria-label="حذف"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`حذف الجولة #${deleteTarget?.roundNumber ?? ""}؟`}
        description="لا يمكن التراجع عن هذا الإجراء. سيتم حذف الجولة نهائياً."
        confirmText="حذف"
        cancelText="إلغاء"
        variant="danger"
        isLoading={isDeleting}
      />
    </>
  );
}