import { sql } from "@/lib/db/connection";
import type { Round } from "@/types";
import type { ItemSlug } from "@/config/items";

/**
 * جلب كل الجولات مرتبة تنازلياً (الأحدث أولاً)
 */
export async function getAllRounds(): Promise<Round[]> {
  const rows = await sql`
    SELECT 
      id, 
      round_number, 
      item_slug, 
      notes, 
      created_at
    FROM rounds
    ORDER BY round_number DESC
  `;

  return rows.map((r) => ({
    id: r.id as string,
    roundNumber: r.round_number as number,
    itemSlug: r.item_slug as ItemSlug,
    notes: r.notes as string | null,
    createdAt: (r.created_at as Date).toISOString(),
  }));
}

/**
 * جلب جولات مع Pagination + Search + Filter
 */
export async function getRoundsPaginated(params: {
  page: number;
  pageSize: number;
  search?: string;
  itemSlug?: string;
}) {
  const { page, pageSize, search, itemSlug } = params;
  const offset = (page - 1) * pageSize;

  const searchFilter = search
    ? `AND (notes ILIKE '%' || $3 || '%' OR round_number::text LIKE '%' || $3 || '%')`
    : "";

  const itemFilter = itemSlug ? `AND item_slug = $${search ? 4 : 3}` : "";

  const whereClause = `
    WHERE 1=1
    ${itemFilter}
    ${searchFilter}
  `;

  const params_array: (string | number)[] = [pageSize, offset];
  if (itemSlug) params_array.push(itemSlug);
  if (search) params_array.push(search);

  const dataQuery = `
    SELECT 
      id, 
      round_number, 
      item_slug, 
      notes, 
      created_at
    FROM rounds
    ${whereClause}
    ORDER BY round_number DESC
    LIMIT $1 OFFSET $2
  `;

  const countQuery = `
    SELECT COUNT(*)::int as total
    FROM rounds
    ${whereClause}
  `;

  const [dataRows, countRows] = await Promise.all([
    sql.query(dataQuery, params_array),
    sql.query(countQuery, params_array.slice(2)),
  ]);

  const rounds: Round[] = (dataRows as Record<string, unknown>[]).map((r) => ({
    id: r.id as string,
    roundNumber: r.round_number as number,
    itemSlug: r.item_slug as ItemSlug,
    notes: r.notes as string | null,
    createdAt: (r.created_at as Date).toISOString(),
  }));

  const total = (countRows as { total: number }[])[0]?.total ?? 0;

  return {
    rounds,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

/**
 * جلب جولة واحدة بالـ ID
 */
export async function getRoundById(id: string): Promise<Round | null> {
  const rows = await sql`
    SELECT id, round_number, item_slug, notes, created_at
    FROM rounds
    WHERE id = ${id}
    LIMIT 1
  `;

  if (rows.length === 0) return null;

  const r = rows[0];
  return {
    id: r.id as string,
    roundNumber: r.round_number as number,
    itemSlug: r.item_slug as ItemSlug,
    notes: r.notes as string | null,
    createdAt: (r.created_at as Date).toISOString(),
  };
}

/**
 * جلب آخر جولة (أعلى رقم)
 */
export async function getLastRoundNumber(): Promise<number> {
  const rows = await sql`
    SELECT COALESCE(MAX(round_number), 0)::int as last_number
    FROM rounds
  `;
  return (rows[0]?.last_number as number) ?? 0;
}

/**
 * إدخال جولة جديدة
 * - round_number يتم إنشاؤه تلقائياً (آخر رقم + 1)
 */
export async function insertRound(input: {
  itemSlug: string;
  notes?: string | null;
}): Promise<Round> {
  // transaction ضمنية: جلب آخر رقم ثم إدخال
  const rows = await sql`
    INSERT INTO rounds (round_number, item_slug, notes)
    SELECT COALESCE(MAX(round_number), 0) + 1, ${input.itemSlug}, ${input.notes ?? null}
    FROM rounds
    RETURNING id, round_number, item_slug, notes, created_at
  `;

  const r = rows[0];
  return {
    id: r.id as string,
    roundNumber: r.round_number as number,
    itemSlug: r.item_slug as ItemSlug,
    notes: r.notes as string | null,
    createdAt: (r.created_at as Date).toISOString(),
  };
}

/**
 * تعديل جولة (العنصر أو الملاحظات)
 */
export async function updateRound(input: {
  id: string;
  itemSlug: string;
  notes?: string | null;
}): Promise<Round | null> {
  const rows = await sql`
    UPDATE rounds
    SET item_slug = ${input.itemSlug}, notes = ${input.notes ?? null}
    WHERE id = ${input.id}
    RETURNING id, round_number, item_slug, notes, created_at
  `;

  if (rows.length === 0) return null;

  const r = rows[0];
  return {
    id: r.id as string,
    roundNumber: r.round_number as number,
    itemSlug: r.item_slug as ItemSlug,
    notes: r.notes as string | null,
    createdAt: (r.created_at as Date).toISOString(),
  };
}

/**
 * حذف جولة بالـ ID
 */
export async function deleteRound(id: string): Promise<boolean> {
  const rows = await sql`
    DELETE FROM rounds
    WHERE id = ${id}
    RETURNING id
  `;
  return rows.length > 0;
}

/**
 * عدد الجولات الإجمالي
 */
export async function getRoundsCount(): Promise<number> {
  const rows = await sql`SELECT COUNT(*)::int as count FROM rounds`;
  return (rows[0]?.count as number) ?? 0;
}

/**
 * جلب كل الجولات (لأغراض التوقع)
 */
export async function getAllRoundsForPrediction(): Promise<
  Array<{ roundNumber: number; itemSlug: ItemSlug }>
> {
  const rows = await sql`
    SELECT round_number, item_slug
    FROM rounds
    ORDER BY round_number ASC
  `;

  return rows.map((r) => ({
    roundNumber: r.round_number as number,
    itemSlug: r.item_slug as ItemSlug, // هنا استخدمنا ItemSlug بدل string
  }));
}