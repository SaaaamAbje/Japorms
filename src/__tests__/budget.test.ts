import { describe, expect, it } from "vitest";
import { calculateBudgetSummary } from "@/lib/intelligence/budget";
import type { PurchaseRecord, WishlistItem } from "@/lib/types";

describe("calculateBudgetSummary", () => {
  it("returns zeroed summary for a brand-new user", () => {
    const summary = calculateBudgetSummary({
      monthlyBudget: 0,
      currency: "PHP",
      purchaseHistory: [],
      wishlistItems: [],
      referenceDate: new Date("2026-12-15T00:00:00.000Z"),
    });

    expect(summary.spentThisMonth).toBe(0);
    expect(summary.totalLifetimeSpend).toBe(0);
    expect(summary.totalEstimatedWishlistValue).toBe(0);
    expect(summary.remainingBudget).toBeNull();
    expect(summary.isOverBudget).toBe(false);
    expect(summary.estimatedVsActualVariance).toBeNull();
  });

  it("computes remaining budget, monthly spend, and variance accurately", () => {
    const records: PurchaseRecord[] = [
      {
        id: "p-1",
        userId: "u-1",
        wishlistItemId: "wl-1",
        wardrobeItemId: "w-1",
        itemName: "Trousers",
        category: "bottoms",
        brand: null,
        estimatedPrice: 2500,
        actualPrice: 2200,
        currency: "PHP",
        storeName: null,
        purchasedAt: "2026-12-05",
        notes: null,
        createdAt: "2026-12-05T00:00:00.000Z",
      },
      {
        id: "p-2",
        userId: "u-1",
        wishlistItemId: null,
        wardrobeItemId: null,
        itemName: "Cap",
        category: "accessories",
        brand: null,
        estimatedPrice: null,
        actualPrice: 800,
        currency: "PHP",
        storeName: null,
        purchasedAt: "2026-10-12",
        notes: null,
        createdAt: "2026-10-12T00:00:00.000Z",
      },
    ];

    const wishlist: WishlistItem[] = [
      {
        id: "wl-2",
        userId: "u-1",
        name: "Jacket",
        category: "outerwear",
        subcategory: "Jackets",
        brand: null,
        color: "Navy",
        secondaryColor: null,
        estimatedPrice: 3000,
        storeName: null,
        productUrl: null,
        priority: "medium",
        status: "planned",
        imageUrl: null,
        imagePath: null,
        notes: null,
        createdAt: "2026-12-01T00:00:00.000Z",
        updatedAt: "2026-12-01T00:00:00.000Z",
      },
    ];

    const summary = calculateBudgetSummary({
      monthlyBudget: 5000,
      currency: "PHP",
      purchaseHistory: records,
      wishlistItems: wishlist,
      referenceDate: new Date("2026-12-20T00:00:00.000Z"),
    });

    expect(summary.spentThisMonth).toBe(2200);
    expect(summary.remainingBudget).toBe(2800);
    expect(summary.utilizationPercent).toBe(44);
    expect(summary.totalLifetimeSpend).toBe(3000);
    expect(summary.totalEstimatedWishlistValue).toBe(3000);
    expect(summary.estimatedVsActualVariance).toBe(-300);
    expect(summary.isOverBudget).toBe(false);
  });
});
