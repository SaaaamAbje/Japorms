import type {
  CategoryKey,
  CurrencyCode,
  ItemCondition,
  WishlistPriority,
  WishlistStatus,
} from "./types";

export interface CategoryDefinition {
  key: CategoryKey;
  label: string;
  singular: string;
  subcategories: readonly string[];
  description: string;
}

export const CATEGORIES: readonly CategoryDefinition[] = [
  {
    key: "shoes",
    label: "Shoes",
    singular: "Shoe",
    subcategories: [
      "Sneakers",
      "Running shoes",
      "Casual shoes",
      "Formal shoes",
      "Sandals",
    ],
    description: "Everyday, athletic, casual, and formal footwear.",
  },
  {
    key: "tops",
    label: "Tops",
    singular: "Top",
    subcategories: [
      "T-shirts",
      "Polo shirts",
      "Casual shirts",
      "Long sleeves",
    ],
    description: "Core upper-body garments for layering and daily wear.",
  },
  {
    key: "bottoms",
    label: "Bottoms",
    singular: "Bottom",
    subcategories: ["Shorts", "Jeans", "Trousers", "Joggers"],
    description: "Denim, tailored trousers, shorts, and lounge bottoms.",
  },
  {
    key: "outerwear",
    label: "Outerwear",
    singular: "Outerwear",
    subcategories: ["Sweatshirts", "Hoodies", "Jackets", "Coats"],
    description: "Mid-layers, structured jackets, and weather protection.",
  },
  {
    key: "accessories",
    label: "Accessories",
    singular: "Accessory",
    subcategories: ["Bags", "Caps", "Belts", "Watches"],
    description: "Functional accents and everyday carry essentials.",
  },
] as const;

export const CATEGORY_MAP: Record<CategoryKey, CategoryDefinition> = {
  shoes: CATEGORIES[0]!,
  tops: CATEGORIES[1]!,
  bottoms: CATEGORIES[2]!,
  outerwear: CATEGORIES[3]!,
  accessories: CATEGORIES[4]!,
};

export const CATEGORY_KEYS: readonly CategoryKey[] = [
  "shoes",
  "tops",
  "bottoms",
  "outerwear",
  "accessories",
];

export const ITEM_CONDITIONS: readonly {
  value: ItemCondition;
  label: string;
  description: string;
}[] = [
  { value: "new", label: "New", description: "Unworn or with original tags" },
  {
    value: "like_new",
    label: "Like New",
    description: "Minimal wear, pristine condition",
  },
  { value: "good", label: "Good", description: "Gently used, well maintained" },
  { value: "fair", label: "Fair", description: "Noticeable wear, fully usable" },
  { value: "worn", label: "Worn", description: "Heavy wear or nearing replacement" },
];

export const CONDITION_LABEL_MAP: Record<ItemCondition, string> = {
  new: "New",
  like_new: "Like New",
  good: "Good",
  fair: "Fair",
  worn: "Worn",
};

export const WISHLIST_PRIORITIES: readonly {
  value: WishlistPriority;
  label: string;
}[] = [
  { value: "high", label: "High priority" },
  { value: "medium", label: "Medium priority" },
  { value: "low", label: "Low priority" },
];

export const WISHLIST_STATUSES: readonly {
  value: WishlistStatus;
  label: string;
}[] = [
  { value: "considering", label: "Considering" },
  { value: "planned", label: "Planned" },
  { value: "purchased", label: "Purchased" },
  { value: "archived", label: "Archived" },
];

export interface ColorOption {
  name: string;
  hex: string;
  isNeutral: boolean;
}

export const COLOR_PALETTE: readonly ColorOption[] = [
  { name: "Black", hex: "#1C1B19", isNeutral: true },
  { name: "White", hex: "#F7F6F2", isNeutral: true },
  { name: "Off-White", hex: "#EAE5DC", isNeutral: true },
  { name: "Cream", hex: "#DFD5C3", isNeutral: true },
  { name: "Beige", hex: "#CBBBA0", isNeutral: true },
  { name: "Taupe", hex: "#9E9284", isNeutral: true },
  { name: "Gray", hex: "#7E7E7B", isNeutral: true },
  { name: "Charcoal", hex: "#3D3C3A", isNeutral: true },
  { name: "Brown", hex: "#6B4E37", isNeutral: true },
  { name: "Navy", hex: "#1E334D", isNeutral: true },
  { name: "Blue", hex: "#3A608C", isNeutral: false },
  { name: "Light Blue", hex: "#9CB4C9", isNeutral: false },
  { name: "Olive", hex: "#5A6245", isNeutral: false },
  { name: "Green", hex: "#2F5E48", isNeutral: false },
  { name: "Burgundy", hex: "#6D2A37", isNeutral: false },
  { name: "Red", hex: "#A1342E", isNeutral: false },
  { name: "Terracotta", hex: "#A65E46", isNeutral: false },
  { name: "Mustard", hex: "#B88C38", isNeutral: false },
  { name: "Pink", hex: "#C9989E", isNeutral: false },
  { name: "Purple", hex: "#5B4A70", isNeutral: false },
  { name: "Multi-color", hex: "#8B857B", isNeutral: false },
];

export const NEUTRAL_COLORS = new Set(
  COLOR_PALETTE.filter((c) => c.isNeutral).map((c) => c.name.toLowerCase()),
);

export const COLOR_HEX_MAP: Record<string, string> = Object.fromEntries(
  COLOR_PALETTE.map((c) => [c.name.toLowerCase(), c.hex]),
);

export const CURRENCIES: readonly {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
}[] = [
  { code: "PHP", symbol: "₱", label: "Philippine Peso (PHP)", locale: "en-PH" },
  { code: "USD", symbol: "$", label: "US Dollar (USD)", locale: "en-US" },
  { code: "EUR", symbol: "€", label: "Euro (EUR)", locale: "en-IE" },
  { code: "GBP", symbol: "£", label: "British Pound (GBP)", locale: "en-GB" },
  { code: "JPY", symbol: "¥", label: "Japanese Yen (JPY)", locale: "ja-JP" },
  { code: "SGD", symbol: "S$", label: "Singapore Dollar (SGD)", locale: "en-SG" },
];

export const DEFAULT_CURRENCY: CurrencyCode = "PHP";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
] as const;

export const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

export const LOCAL_STORAGE_KEY = "porma_store_v1";
export const LOCAL_STORAGE_VERSION = 1;
