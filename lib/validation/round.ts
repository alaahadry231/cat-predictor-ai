import { z } from "zod";
import { ITEM_SLUGS } from "@/config/items";

/**
 * Schema إدخال جولة جديدة
 */
export const createRoundSchema = z.object({
  itemSlug: z.enum(ITEM_SLUGS as [string, ...string[]], {
    message: "العنصر المحدد غير صالح",
  }),
  notes: z
    .string()
    .max(500, "الملاحظات طويلة جداً (الحد الأقصى 500 حرف)")
    .optional()
    .nullable()
    .transform((val) => (val?.trim() === "" ? null : val)),
});

export type CreateRoundInput = z.infer<typeof createRoundSchema>;

/**
 * Schema تعديل جولة
 */
export const updateRoundSchema = z.object({
  id: z.string().uuid("معرف الجولة غير صالح"),
  itemSlug: z.enum(ITEM_SLUGS as [string, ...string[]], {
    message: "العنصر المحدد غير صالح",
  }),
  notes: z
    .string()
    .max(500, "الملاحظات طويلة جداً")
    .optional()
    .nullable()
    .transform((val) => (val?.trim() === "" ? null : val)),
});

export type UpdateRoundInput = z.infer<typeof updateRoundSchema>;

/**
 * Schema حذف جولة
 */
export const deleteRoundSchema = z.object({
  id: z.string().uuid("معرف الجولة غير صالح"),
});

export type DeleteRoundInput = z.infer<typeof deleteRoundSchema>;

/**
 * Schema استعلام سجل الجولات (Filter + Pagination)
 */
export const roundsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(5).max(100).default(20),
  search: z.string().optional(),
  itemSlug: z.enum(ITEM_SLUGS as [string, ...string[]]).optional(),
});

export type RoundsQueryInput = z.infer<typeof roundsQuerySchema>;