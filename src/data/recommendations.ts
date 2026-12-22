import type { Category, ColorName, Suggestion } from "@/types";

// Hand-written samples. No wardrobe analysis or AI produces these yet.
export const essentials: Suggestion[] = [
  { id: "r1", name: "Dark Formal Trousers", category: "Trousers", color: "Grey", estimatedPrice: 2790, priority: "High", reason: "A dark pair covers events that jeans and chinos don't." },
  { id: "r2", name: "Black Leather Loafers", category: "Shoes", color: "Black", estimatedPrice: 4890, priority: "High", reason: "A dressier shoe for formal occasions." },
  { id: "r3", name: "White Dress Shirt", category: "Shirts", color: "White", estimatedPrice: 1750, priority: "Medium", reason: "A reliable base for formal wear." },
  { id: "r4", name: "Packable Rain Jacket", category: "Jackets", color: "Navy", estimatedPrice: 2990, priority: "Medium", reason: "A light layer for rainy season." },
];

export const recommendedCategories: { category: Category; note: string }[] = [
  { category: "Trousers", note: "Add range between chinos and formal wear." },
  { category: "Jackets", note: "Add one weather-ready layer." },
  { category: "Shirts", note: "Add a crisp option for events." },
];

export const suggestedColors: { color: ColorName; note: string }[] = [
  { color: "Grey", note: "Pairs with navy, white and black pieces." },
  { color: "Burgundy", note: "A restrained accent against beige and denim." },
  { color: "White", note: "A base for dressier combinations." },
];

export const wardrobeGaps: { title: string; detail: string }[] = [
  { title: "Formal occasions", detail: "Check that you can dress for a wedding or an interview." },
  { title: "Wet weather", detail: "Check for water-resistant outerwear and footwear." },
  { title: "Activewear", detail: "Check for training shoes and performance tops." },
];
