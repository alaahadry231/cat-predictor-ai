import { z } from "zod";
import { ITEM_SLUGS } from "@/config/items";

const roundSchema = z.object({
  id: z.string().uuid().optional(),
  roundNumber: z.number().int().positive(),
  itemSlug: z.enum(ITEM_SLUGS as [string, ...string[]]),
  notes: z.string().nullable().optional(),
  createdAt: z.string(),
});

const backupSchema = z.object({
  version: z.string(),
  exportedAt: z.string(),
  rounds: z.array(roundSchema),
  predictions: z.array(z.any()).optional(),
});

export type ParsedBackup = z.infer<typeof backupSchema>;

export function validateBackupJson(raw: unknown):
  | { success: true; data: ParsedBackup }
  | { success: false; error: string } {
  const result = backupSchema.safeParse(raw);
  if (!result.success) {
    const firstError = result.error.issues[0];
    return {
      success: false,
      error: `ملف غير صالح: ${firstError.path.join(".")} — ${firstError.message}`,
    };
  }
  return { success: true, data: result.data };
}