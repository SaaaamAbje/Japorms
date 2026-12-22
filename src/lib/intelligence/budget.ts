import { DEFAULT_CURRENCY } from "@/lib/constants";
import type {
  BudgetSummary,
  CurrencyCode,
  PurchaseRecord,
  WishlistItem,
} from "@/lib/types";
import { getCurrentMonthKey, isDateInMonth } from "@/lib/utils";

export function calculateBudgetSummary(params: {
  monthlyBudget: number;
  currency?: CurrencyCode;
  purchaseHistory: PurchaseRecord[];
  wishlistItems: WishlistItem[];
  referenceDate?: Date;
}): BudgetSummary {
  const currency = params.currency ?? DEFAULT_CURRENCY;
  const monthlyBudget =
    Number.isFinite(params.monthlyBudget) && params.monthlyBudget > 0
      ? params.monthlyBudget
      : 0;
  const monthKey = getCurrentMonthKey(params.referenceDate ?? new Date());

  const thisMonthPurchases = params.purchaseHistory.filter((record) =>
    isDateInMonth(record.purchasedAt, monthKey),
  );

  const spentThisMonth = thisMonthPurchases.reduce(
    (sum, record) => sum + (Number.isFinite(record.actualPrice) ? record.actualPrice : 0),
    0,
  );

  const totalLifetimeSpend = params.purchaseHistory.reduce(
    (sum, record) => sum + (Number.isFinite(record.actualPrice) ? record.actualPrice : 0),
    0,
  );

  const activeWishlist = params.wishlistItems.filter(
    (item) => item.status === "considering" || item.status === "planned",
  );

  const totalEstimatedWishlistValue = activeWishlist.reduce(
    (sum, item) =>
      sum +
      (typeof item.estimatedPrice === "number" && Number.isFinite(item.estimatedPrice)
        ? item.estimatedPrice
        : 0),
    0,
  );

  const comparablePurchases = params.purchaseHistory.filter(
    (record) =>
      typeof record.estimatedPrice === "number" &&
      Number.isFinite(record.estimatedPrice),
  );

  const estimatedVsActualVariance =
    comparablePurchases.length > 0
      ? comparablePurchases.reduce(
          (sum, record) => sum + (record.actualPrice - (record.estimatedPrice ?? 0)),
          0,
        )
      : null;

  const hasBudget = monthlyBudget > 0;
  const remainingBudget = hasBudget ? monthlyBudget - spentThisMonth : null;
  const utilizationPercent = hasBudget
    ? Math.round((spentThisMonth / monthlyBudget) * 100)
    : null;
  const isOverBudget = hasBudget && spentThisMonth > monthlyBudget;

  return {
    currency,
    monthlyBudget,
    spentThisMonth,
    remainingBudget,
    utilizationPercent,
    isOverBudget,
    totalLifetimeSpend,
    totalEstimatedWishlistValue,
    purchaseCountThisMonth: thisMonthPurchases.length,
    estimatedVsActualVariance,
  };
}
