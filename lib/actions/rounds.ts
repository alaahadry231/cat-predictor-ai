"use server";

import { sql } from "@/lib/db/connection";
import { revalidatePath } from "next/cache";
import {
  createRoundSchema,
  updateRoundSchema,
  deleteRoundSchema,
} from "@/lib/validation/round";
import {
  insertRound,
  updateRound,
  deleteRound,
  getRoundById,
  getLastRoundNumber,
  getAllRounds,
} from "@/lib/db/queries/rounds";
import { runImportBacktest } from "@/lib/backtesting/import-backtest";
import type { ItemSlug } from "@/config/items";

type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

/* ============================================================
   حفظ جولة جديدة
   ============================================================ */
export async function saveRoundAction(
  formData: FormData
): Promise<ActionResult<{ id: string; roundNumber: number }>> {
  try {
    const raw = {
      itemSlug: formData.get("itemSlug") as string,
      notes: (formData.get("notes") as string) || null,
    };

    const parsed = createRoundSchema.safeParse(raw);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message ?? "بيانات غير صالحة";
      return { success: false, error: firstError };
    }

    const round = await insertRound({
      itemSlug: parsed.data.itemSlug,
      notes: parsed.data.notes,
    });

    revalidatePath("/rounds");
    revalidatePath("/dashboard");

    return {
      success: true,
      data: { id: round.id, roundNumber: round.roundNumber },
    };
  } catch (err) {
    console.error("[saveRoundAction]", err);
    return { success: false, error: "حدث خطأ أثناء حفظ الجولة" };
  }
}

/* ============================================================
   تعديل جولة موجودة
   ============================================================ */
export async function updateRoundAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    const raw = {
      id: formData.get("id") as string,
      itemSlug: formData.get("itemSlug") as string,
      notes: (formData.get("notes") as string) || null,
    };

    const parsed = updateRoundSchema.safeParse(raw);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message ?? "بيانات غير صالحة";
      return { success: false, error: firstError };
    }

    const updated = await updateRound({
      id: parsed.data.id,
      itemSlug: parsed.data.itemSlug,
      notes: parsed.data.notes,
    });

    if (!updated) {
      return { success: false, error: "الجولة غير موجودة" };
    }

    revalidatePath("/rounds");
    revalidatePath("/dashboard");

    return { success: true, data: undefined };
  } catch (err) {
    console.error("[updateRoundAction]", err);
    return { success: false, error: "حدث خطأ أثناء تعديل الجولة" };
  }
}

/* ============================================================
   حذف جولة
   ============================================================ */
export async function deleteRoundAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    const raw = { id: formData.get("id") as string };
    const parsed = deleteRoundSchema.safeParse(raw);
    if (!parsed.success) {
      return { success: false, error: "معرف الجولة غير صالح" };
    }

    const deleted = await deleteRound(parsed.data.id);
    if (!deleted) {
      return { success: false, error: "الجولة غير موجودة أو محذوفة مسبقاً" };
    }

    revalidatePath("/rounds");
    revalidatePath("/dashboard");

    return { success: true, data: undefined };
  } catch (err) {
    console.error("[deleteRoundAction]", err);
    return { success: false, error: "حدث خطأ أثناء حذف الجولة" };
  }
}

/* ============================================================
   جلب معلومات الجولة القادمة (للاستخدام في صفحة الإدخال)
   ============================================================ */
export async function getNextRoundNumberAction(): Promise<number> {
  try {
    const last = await getLastRoundNumber();
    return last + 1;
  } catch (err) {
    console.error("[getNextRoundNumberAction]", err);
    return 1;
  }
}

/* ============================================================
   حذف كل الجولات (Reset)
   ============================================================ */
export async function deleteAllRoundsAction(): Promise<ActionResult<{ deleted: number }>> {
  try {
    const result = await sql`DELETE FROM rounds RETURNING id`;
    const deletedCount = result.length;

    await sql`DELETE FROM predictions`;

    revalidatePath("/rounds");
    revalidatePath("/dashboard");
    revalidatePath("/predictions");
    revalidatePath("/analytics");
    revalidatePath("/performance");

    return { success: true, data: { deleted: deletedCount } };
  } catch (err) {
    console.error("[deleteAllRoundsAction]", err);
    return { success: false, error: "فشل حذف الجولات" };
  }
}

/* ============================================================
   تشغيل تحليل الأداء (Backtesting) على الجولات الحالية
   ============================================================ */
export async function runImportBacktestAction() {
  try {
    const rounds = await getAllRounds();

    if (rounds.length < 20) {
      return {
        success: false as const,
        error: `نحتاج 20 جولة على الأقل للتحليل (عندك ${rounds.length})`,
      };
    }

    const roundsForModel = rounds.map((r) => ({
      roundNumber: r.roundNumber,
      itemSlug: r.itemSlug as ItemSlug,
    }));

    const result = runImportBacktest(roundsForModel, 10);

    return { success: true as const, data: result };
  } catch (err) {
    console.error("[runImportBacktestAction]", err);
    return { success: false as const, error: "فشل تشغيل التحليل" };
  }
}