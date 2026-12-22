import { describe, expect, it } from "vitest";
import {
  validateImageFile,
  wardrobeItemInputSchema,
  wishlistItemInputSchema,
} from "@/lib/validation";

describe("validation schemas", () => {
  it("accepts a valid wardrobe item and rejects mismatched subcategories", () => {
    const valid = wardrobeItemInputSchema.safeParse({
      name: "Oxford Shirt",
      category: "tops",
      subcategory: "Casual shirts",
      brand: "",
      primaryColor: "Off-White",
      secondaryColor: "",
      size: "M",
      purchasePrice: "1890",
      purchaseDate: "2026-12-01",
      condition: "new",
      imageUrl: null,
      imagePath: null,
      notes: "",
    });
    expect(valid.success).toBe(true);

    const invalid = wardrobeItemInputSchema.safeParse({
      name: "Bad Combo",
      category: "shoes",
      subcategory: "Hoodies",
      primaryColor: "Black",
      condition: "good",
    });
    expect(invalid.success).toBe(false);
  });

  it("rejects unsafe javascript: product URLs on wishlist items", () => {
    const unsafe = wishlistItemInputSchema.safeParse({
      name: "Test Item",
      category: "shoes",
      color: "Navy",
      priority: "medium",
      productUrl: "javascript:alert(1)",
    });
    expect(unsafe.success).toBe(false);

    const safe = wishlistItemInputSchema.safeParse({
      name: "Test Item",
      category: "shoes",
      color: "Navy",
      priority: "medium",
      productUrl: "https://example.com/product",
    });
    expect(safe.success).toBe(true);
  });

  it("validates image MIME types and size limits", () => {
    expect(
      validateImageFile({ name: "shoe.jpg", type: "image/jpeg", size: 250_000 }),
    ).toEqual({ valid: true });

    expect(
      validateImageFile({ name: "malware.svg", type: "image/svg+xml", size: 1000 }),
    ).toHaveProperty("valid", false);

    expect(
      validateImageFile({ name: "huge.png", type: "image/png", size: 20_000_000 }),
    ).toHaveProperty("valid", false);
  });
});
