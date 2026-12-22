export const CATEGORIES = [
  "Shoes", "T-shirts", "Shirts", "Shorts", "Jeans",
  "Trousers", "Sweatshirts", "Hoodies", "Jackets", "Accessories",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const COLORS = {
  Black: "#2b2a29", White: "#f4f2ee", Grey: "#9b9893", Navy: "#2e3a52",
  Blue: "#5d7896", Beige: "#cbb99c", Brown: "#7a5a43", Olive: "#6d7052",
  Burgundy: "#6e2f35", Red: "#a8352f", Orange: "#c2702f", Yellow: "#d3ad3f",
  Green: "#3f6b4a", Pink: "#d39aa4", Purple: "#6a5079", Multicolor: "#a5897a",
} as const;
export type ColorName = keyof typeof COLORS;

export const PRIORITIES = ["High", "Medium", "Low"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const STATUSES = ["Wanted", "Saving", "Purchased"] as const;
export type PurchaseStatus = (typeof STATUSES)[number];

export interface WardrobeItem {
  id: string;
  name: string;
  brand: string;
  category: Category;
  color: ColorName;
  size: string;
  /** 0 means not recorded */
  price: number;
  /** ISO date, YYYY-MM-DD */
  addedAt: string;
  notes?: string;
  /** The user's photo as a JPEG data URL */
  imageUrl?: string;
}

export interface WishlistItem {
  id: string;
  name: string;
  brand: string;
  category: Category;
  color: ColorName;
  price: number;
  priority: Priority;
  status: PurchaseStatus;
  addedAt: string;
  /** The user's photo as a JPEG data URL */
  imageUrl?: string;
}

export interface Settings {
  name: string;
  email: string;
  monthlyBudget: number;
  theme: "light" | "dark" | "system";
  density: "comfortable" | "compact";
}

export interface Suggestion {
  id: string;
  name: string;
  category: Category;
  color: ColorName;
  estimatedPrice: number;
  priority: Priority;
  reason: string;
}
