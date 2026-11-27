/**
 * العناصر الرسمية الثمانية للعبة القط اللعوب
 * ⚠️ لا تعدّل هذه القائمة أو تضيف عناصر جديدة
 */

export type ItemSlug =
  | "rooster"
  | "corn"
  | "tomato"
  | "shrimp"
  | "sheep"
  | "carrot"
  | "fish"
  | "pepper";

export type ItemCategory = "meat" | "vegetable";

export interface GameItem {
  slug: ItemSlug;
  nameAr: string;
  emoji: string;
  color: string;
  sortOrder: number;
  gradient: string;
  category: ItemCategory;
}

export const GAME_ITEMS: readonly GameItem[] = [
  {
    slug: "rooster",
    nameAr: "الديك",
    emoji: "🐓",
    color: "#F59E0B",
    sortOrder: 1,
    gradient: "from-amber-500/20 to-orange-500/10",
    category: "meat",
  },
  {
    slug: "corn",
    nameAr: "الذرة",
    emoji: "🌽",
    color: "#EAB308",
    sortOrder: 2,
    gradient: "from-yellow-500/20 to-amber-500/10",
    category: "vegetable",
  },
  {
    slug: "tomato",
    nameAr: "الطماطم",
    emoji: "🍅",
    color: "#EF4444",
    sortOrder: 3,
    gradient: "from-red-500/20 to-rose-500/10",
    category: "vegetable",
  },
  {
    slug: "shrimp",
    nameAr: "الكنبري",
    emoji: "🦐",
    color: "#F97316",
    sortOrder: 4,
    gradient: "from-orange-500/20 to-red-500/10",
    category: "meat",
  },
  {
    slug: "sheep",
    nameAr: "الخاروف",
    emoji: "🐑",
    color: "#94A3B8",
    sortOrder: 5,
    gradient: "from-slate-400/20 to-slate-500/10",
    category: "meat",
  },
  {
    slug: "carrot",
    nameAr: "الجزر",
    emoji: "🥕",
    color: "#FB923C",
    sortOrder: 6,
    gradient: "from-orange-400/20 to-amber-500/10",
    category: "vegetable",
  },
  {
    slug: "fish",
    nameAr: "السمك",
    emoji: "🐟",
    color: "#3B82F6",
    sortOrder: 7,
    gradient: "from-blue-500/20 to-cyan-500/10",
    category: "meat",
  },
  {
    slug: "pepper",
    nameAr: "الفلفل",
    emoji: "🌶️",
    color: "#22C55E",
    sortOrder: 8,
    gradient: "from-green-500/20 to-emerald-500/10",
    category: "vegetable",
  },
] as const;

export const ITEMS_COUNT = GAME_ITEMS.length;

export const ITEMS_BY_SLUG: Record<ItemSlug, GameItem> = GAME_ITEMS.reduce(
  (acc, item) => {
    acc[item.slug] = item;
    return acc;
  },
  {} as Record<ItemSlug, GameItem>
);

export const ITEM_SLUGS: readonly ItemSlug[] = GAME_ITEMS.map((i) => i.slug);

export const MEAT_ITEMS = GAME_ITEMS.filter((i) => i.category === "meat");
export const VEGETABLE_ITEMS = GAME_ITEMS.filter((i) => i.category === "vegetable");

export function isValidItemSlug(value: string): value is ItemSlug {
  return ITEM_SLUGS.includes(value as ItemSlug);
}