import type { CategoryKey, ItemCondition, WishlistPriority } from "@/lib/types";

export interface CategoryTheme {
  bg: string;
  soft: string;
  text: string;
  bar: string;
  hex: string;
  tagLabel: string;
}

export const CATEGORY_THEMES: Record<CategoryKey, CategoryTheme> = {
  shoes: {
    bg: "bg-olive",
    soft: "bg-[#EFF2EC]",
    text: "text-olive",
    bar: "bg-olive",
    hex: "#78836A",
    tagLabel: "01",
  },
  tops: {
    bg: "bg-[#6D7984]",
    soft: "bg-[#F0F2F4]",
    text: "text-[#58636D]",
    bar: "bg-[#6D7984]",
    hex: "#6D7984",
    tagLabel: "02",
  },
  bottoms: {
    bg: "bg-[#8B7D6B]",
    soft: "bg-[#F4F1EC]",
    text: "text-[#736656]",
    bar: "bg-[#8B7D6B]",
    hex: "#8B7D6B",
    tagLabel: "03",
  },
  outerwear: {
    bg: "bg-[#5C6652]",
    soft: "bg-[#EEF1EC]",
    text: "text-[#5C6652]",
    bar: "bg-[#5C6652]",
    hex: "#5C6652",
    tagLabel: "04",
  },
  accessories: {
    bg: "bg-[#858585]",
    soft: "bg-[#F2F0EB]",
    text: "text-[#636363]",
    bar: "bg-[#858585]",
    hex: "#858585",
    tagLabel: "05",
  },
};

export const PRIORITY_TONE: Record<
  WishlistPriority,
  "coral" | "marigold" | "neutral"
> = {
  high: "coral",
  medium: "marigold",
  low: "neutral",
};

export const CONDITION_TONE: Record<
  ItemCondition,
  "matcha" | "cobalt" | "marigold" | "coral" | "neutral"
> = {
  new: "cobalt",
  like_new: "matcha",
  good: "matcha",
  fair: "marigold",
  worn: "coral",
};
