import { CATEGORIES, type Category, type WardrobeItem, type WishlistItem } from "@/types";

export const GROUPS = {
  Shoes: ["Shoes"],
  Tops: ["T-shirts", "Shirts", "Sweatshirts", "Hoodies"],
  Bottoms: ["Shorts", "Jeans", "Trousers"],
  Outerwear: ["Jackets"],
  Accessories: ["Accessories"],
} satisfies Record<string, Category[]>;

export type GroupName = keyof typeof GROUPS;

export const inGroup = (category: Category, group: GroupName) => (GROUPS[group] as Category[]).includes(category);

export const countGroup = (items: WardrobeItem[], group: keyof typeof GROUPS) =>
  items.filter((i) => inGroup(i.category, group)).length;

export const categoryStats = (items: WardrobeItem[]) =>
  CATEGORIES.map((category) => {
    const inCategory = items.filter((i) => i.category === category);
    return { category, count: inCategory.length, value: totalPrice(inCategory) };
  });

export const totalPrice = (items: { price: number }[]) => items.reduce((sum, i) => sum + i.price, 0);
export const newestFirst = <T extends { addedAt: string }>(items: T[]) =>
  [...items].sort((a, b) => b.addedAt.localeCompare(a.addedAt));
export const openWishlist = (items: WishlistItem[]) => items.filter((i) => i.status !== "Purchased");

export const SORTS = {
  newest: "Newest first",
  oldest: "Oldest first",
  name: "Name A–Z",
  "price-high": "Price: high to low",
  "price-low": "Price: low to high",
} as const;
export type SortKey = keyof typeof SORTS;

export function filterAndSort(
  items: WardrobeItem[],
  { group, query, category, color, sort }: { group: GroupName | ""; query: string; category: string; color: string; sort: SortKey },
) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = items.filter((i) => {
    const text = `${i.name} ${i.brand} ${i.category} ${i.color}`.toLowerCase();
    return words.every((w) => text.includes(w)) && (!group || inGroup(i.category, group)) && (!category || i.category === category) && (!color || i.color === color);
  });
  const compare: Record<SortKey, (a: WardrobeItem, b: WardrobeItem) => number> = {
    newest: (a, b) => b.addedAt.localeCompare(a.addedAt),
    oldest: (a, b) => a.addedAt.localeCompare(b.addedAt),
    name: (a, b) => a.name.localeCompare(b.name),
    "price-high": (a, b) => b.price - a.price,
    "price-low": (a, b) => a.price - b.price,
  };
  return matches.sort(compare[sort]);
}
