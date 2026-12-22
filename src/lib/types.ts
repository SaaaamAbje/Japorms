export type CategoryKey =
  | "shoes"
  | "tops"
  | "bottoms"
  | "outerwear"
  | "accessories";

export type ItemCondition =
  | "new"
  | "like_new"
  | "good"
  | "fair"
  | "worn";

export type WishlistPriority = "high" | "medium" | "low";

export type WishlistStatus = "considering" | "planned" | "purchased" | "archived";

export type CurrencyCode = "PHP" | "USD" | "EUR" | "GBP" | "JPY" | "SGD";

export type DataSourceMode = "local" | "supabase";

export interface ProfileSettings {
  id: string;
  email: string | null;
  fullName: string | null;
  currency: CurrencyCode;
  monthlyBudget: number;
  stylePreferences: string;
  updatedAt: string;
}

export interface WardrobeItem {
  id: string;
  userId: string;
  name: string;
  category: CategoryKey;
  subcategory: string;
  brand: string | null;
  primaryColor: string;
  secondaryColor: string | null;
  size: string | null;
  purchasePrice: number | null;
  purchaseDate: string | null;
  condition: ItemCondition;
  imageUrl: string | null;
  imagePath: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WishlistItem {
  id: string;
  userId: string;
  name: string;
  category: CategoryKey;
  subcategory: string | null;
  brand: string | null;
  color: string;
  secondaryColor: string | null;
  estimatedPrice: number | null;
  storeName: string | null;
  productUrl: string | null;
  priority: WishlistPriority;
  status: WishlistStatus;
  imageUrl: string | null;
  imagePath: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseRecord {
  id: string;
  userId: string;
  wishlistItemId: string | null;
  wardrobeItemId: string | null;
  itemName: string;
  category: CategoryKey;
  brand: string | null;
  estimatedPrice: number | null;
  actualPrice: number;
  currency: CurrencyCode;
  storeName: string | null;
  purchasedAt: string;
  notes: string | null;
  createdAt: string;
}

export interface LocalPormaStore {
  version: number;
  profile: ProfileSettings;
  wardrobeItems: WardrobeItem[];
  wishlistItems: WishlistItem[];
  purchaseHistory: PurchaseRecord[];
}

export interface WardrobeGapFinding {
  id: string;
  type: "missing_category" | "underrepresented" | "limited_subcategories" | "color_balance" | "repetitive_category";
  category: CategoryKey | null;
  title: string;
  description: string;
  reasoning: string;
  priority: WishlistPriority;
}

export interface SimilarityMatch {
  wardrobeItem: WardrobeItem;
  score: number;
  reasons: string[];
}

export interface WishlistEvaluation {
  wishlistItem: WishlistItem;
  similarityScore: number;
  verdict: "distinct_addition" | "complementary" | "potential_duplicate";
  priority: WishlistPriority;
  matches: SimilarityMatch[];
  reasoning: string[];
  budgetImpact: {
    withinRemainingBudget: boolean | null;
    percentOfMonthlyBudget: number | null;
  };
}

export interface WardrobeAnalysisReport {
  totalWardrobeItems: number;
  totalWishlistItems: number;
  categoryCounts: Record<CategoryKey, number>;
  subcategoryCounts: Record<string, number>;
  colorCounts: Array<{ color: string; count: number; share: number }>;
  brandCounts: Array<{ brand: string; count: number }>;
  neutralShare: number;
  gaps: WardrobeGapFinding[];
  complementaryColors: Array<{ color: string; reason: string }>;
  wishlistEvaluations: WishlistEvaluation[];
}

export interface BudgetSummary {
  currency: CurrencyCode;
  monthlyBudget: number;
  spentThisMonth: number;
  remainingBudget: number | null;
  utilizationPercent: number | null;
  isOverBudget: boolean;
  totalLifetimeSpend: number;
  totalEstimatedWishlistValue: number;
  purchaseCountThisMonth: number;
  estimatedVsActualVariance: number | null;
}

export interface PormaDataStats {
  wardrobeCount: number;
  activeWishlistCount: number;
  totalWishlistCount: number;
  purchaseCount: number;
  wardrobeValue: number;
}
