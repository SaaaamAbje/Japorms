import { describe, expect, it } from "vitest";
import { analyzeWardrobe } from "@/lib/intelligence/analyzer";
import { calculateBudgetSummary } from "@/lib/intelligence/budget";
import type { WardrobeItem, WishlistItem } from "@/lib/types";

describe("analyzeWardrobe", () => {
  it("returns completely empty metrics and no fabricated gaps when wardrobe is empty", () => {
    const report = analyzeWardrobe({
      wardrobeItems: [],
      wishlistItems: [],
    });

    expect(report.totalWardrobeItems).toBe(0);
    expect(report.totalWishlistItems).toBe(0);
    expect(report.gaps).toHaveLength(0);
    expect(report.complementaryColors).toHaveLength(0);
    expect(report.wishlistEvaluations).toHaveLength(0);
    expect(report.categoryCounts.shoes).toBe(0);
    expect(report.categoryCounts.tops).toBe(0);
  });

  it("detects high similarity between a wishlist sneaker and an owned matching sneaker", () => {
    const owned: WardrobeItem = {
      id: "w-1",
      userId: "u-1",
      name: "White Leather Low-Top Sneakers",
      category: "shoes",
      subcategory: "Sneakers",
      brand: "TestBrand",
      primaryColor: "White",
      secondaryColor: null,
      size: "42",
      purchasePrice: 3500,
      purchaseDate: "2026-01-10",
      condition: "good",
      imageUrl: null,
      imagePath: null,
      notes: "everyday minimal sneakers",
      createdAt: "2026-01-10T00:00:00.000Z",
      updatedAt: "2026-01-10T00:00:00.000Z",
    };

    const candidate: WishlistItem = {
      id: "wl-1",
      userId: "u-1",
      name: "Minimal White Court Sneakers",
      category: "shoes",
      subcategory: "Sneakers",
      brand: "TestBrand",
      color: "White",
      secondaryColor: null,
      estimatedPrice: 4000,
      storeName: null,
      productUrl: null,
      priority: "high",
      status: "considering",
      imageUrl: null,
      imagePath: null,
      notes: null,
      createdAt: "2026-02-01T00:00:00.000Z",
      updatedAt: "2026-02-01T00:00:00.000Z",
    };

    const budget = calculateBudgetSummary({
      monthlyBudget: 3000,
      currency: "PHP",
      purchaseHistory: [],
      wishlistItems: [candidate],
    });

    const report = analyzeWardrobe({
      wardrobeItems: [owned],
      wishlistItems: [candidate],
      budgetSummary: budget,
    });

    expect(report.wishlistEvaluations).toHaveLength(1);
    const ev = report.wishlistEvaluations[0]!;
    expect(ev.verdict).toBe("potential_duplicate");
    expect(ev.similarityScore).toBeGreaterThanOrEqual(70);
    expect(ev.priority).toBe("low");
    expect(ev.budgetImpact.withinRemainingBudget).toBe(false);
  });
});
