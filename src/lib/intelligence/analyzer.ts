import {
  CATEGORY_KEYS,
  CATEGORY_MAP,
  NEUTRAL_COLORS,
} from "@/lib/constants";
import type {
  BudgetSummary,
  CategoryKey,
  SimilarityMatch,
  WardrobeAnalysisReport,
  WardrobeGapFinding,
  WardrobeItem,
  WishlistEvaluation,
  WishlistItem,
  WishlistPriority,
} from "@/lib/types";
import { normalizeText } from "@/lib/utils";

const COMPLEMENTARY_SUGGESTIONS: Array<{
  color: string;
  trigger: (colors: Map<string, number>, neutralShare: number) => boolean;
  reason: string;
}> = [
  {
    color: "Navy",
    trigger: (colors) => !colors.has("navy"),
    reason:
      "A deep neutral that pairs easily with white, beige, gray, and olive without feeling as stark as black.",
  },
  {
    color: "Beige",
    trigger: (colors) => !colors.has("beige") && !colors.has("cream") && !colors.has("off-white"),
    reason:
      "Warm earth neutrals soften charcoal and navy outfits and offer flexible layering options.",
  },
  {
    color: "Olive",
    trigger: (colors, neutralShare) => neutralShare >= 0.7 && !colors.has("olive") && !colors.has("green"),
    reason:
      "Because most of your pieces are neutral, a muted olive tone adds quiet depth while staying versatile.",
  },
  {
    color: "White",
    trigger: (colors) => !colors.has("white") && !colors.has("off-white"),
    reason:
      "Light base tones create contrast against darker trousers, denim, and outerwear.",
  },
  {
    color: "Charcoal",
    trigger: (colors) => !colors.has("charcoal") && !colors.has("gray"),
    reason:
      "Mid-to-dark gray tones bridge light and dark pieces cleanly across casual and smart-casual settings.",
  },
  {
    color: "Brown",
    trigger: (colors) => !colors.has("brown"),
    reason:
      "Rich brown accents (especially in footwear, belts, or outerwear) balance cool navy and gray wardrobes.",
  },
];

function extractKeywords(text: string | null | undefined): Set<string> {
  if (!text) return new Set();
  const stopWords = new Set([
    "the",
    "and",
    "for",
    "with",
    "from",
    "size",
    "mens",
    "womens",
    "unisex",
    "item",
    "pair",
  ]);
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((token) => token.length >= 3 && !stopWords.has(token)),
  );
}

function calculateSimilarity(
  candidate: WishlistItem,
  existing: WardrobeItem,
): SimilarityMatch | null {
  let score = 0;
  const reasons: string[] = [];

  if (candidate.category === existing.category) {
    score += 35;
    reasons.push(`Same category (${CATEGORY_MAP[existing.category].label})`);
  }

  const candSub = normalizeText(candidate.subcategory);
  const existSub = normalizeText(existing.subcategory);
  if (candSub && existSub && candSub === existSub) {
    score += 25;
    reasons.push(`Exact subcategory match (${existing.subcategory})`);
  }

  const candColor = normalizeText(candidate.color);
  const existPrimary = normalizeText(existing.primaryColor);
  const existSecondary = normalizeText(existing.secondaryColor);
  if (candColor && candColor === existPrimary) {
    score += 20;
    reasons.push(`Same primary color (${existing.primaryColor})`);
  } else if (candColor && existSecondary && candColor === existSecondary) {
    score += 10;
    reasons.push(`Matches secondary color (${existing.secondaryColor})`);
  }

  const candBrand = normalizeText(candidate.brand);
  const existBrand = normalizeText(existing.brand);
  if (candBrand && existBrand && candBrand === existBrand) {
    score += 10;
    reasons.push(`Same brand (${existing.brand})`);
  }

  const candKeywords = extractKeywords(
    [candidate.name, candidate.notes].filter(Boolean).join(" "),
  );
  const existKeywords = extractKeywords(
    [existing.name, existing.notes].filter(Boolean).join(" "),
  );

  let sharedKeywords = 0;
  for (const kw of candKeywords) {
    if (existKeywords.has(kw)) sharedKeywords += 1;
  }
  if (sharedKeywords > 0) {
    score += Math.min(10, sharedKeywords * 5);
    reasons.push("Similar style or naming descriptors");
  }

  if (score < 35) return null;
  return {
    wardrobeItem: existing,
    score: Math.min(100, score),
    reasons,
  };
}

export function analyzeWardrobe(params: {
  wardrobeItems: WardrobeItem[];
  wishlistItems: WishlistItem[];
  budgetSummary?: BudgetSummary;
}): WardrobeAnalysisReport {
  const { wardrobeItems, wishlistItems, budgetSummary } = params;

  const categoryCounts: Record<CategoryKey, number> = {
    shoes: 0,
    tops: 0,
    bottoms: 0,
    outerwear: 0,
    accessories: 0,
  };
  const subcategoryCounts: Record<string, number> = {};
  const rawColorCounts = new Map<string, { display: string; count: number }>();
  const rawBrandCounts = new Map<string, { display: string; count: number }>();

  let neutralCount = 0;

  for (const item of wardrobeItems) {
    categoryCounts[item.category] += 1;
    subcategoryCounts[item.subcategory] = (subcategoryCounts[item.subcategory] ?? 0) + 1;

    const colorKey = normalizeText(item.primaryColor);
    if (colorKey) {
      const existing = rawColorCounts.get(colorKey);
      if (existing) {
        existing.count += 1;
      } else {
        rawColorCounts.set(colorKey, { display: item.primaryColor, count: 1 });
      }
      if (NEUTRAL_COLORS.has(colorKey)) neutralCount += 1;
    }

    const brandKey = normalizeText(item.brand);
    if (brandKey && item.brand) {
      const existing = rawBrandCounts.get(brandKey);
      if (existing) {
        existing.count += 1;
      } else {
        rawBrandCounts.set(brandKey, { display: item.brand, count: 1 });
      }
    }
  }

  const totalWardrobeItems = wardrobeItems.length;
  const activeWishlist = wishlistItems.filter(
    (item) => item.status === "considering" || item.status === "planned",
  );

  const colorCounts = Array.from(rawColorCounts.values())
    .sort((a, b) => b.count - a.count)
    .map((entry) => ({
      color: entry.display,
      count: entry.count,
      share: totalWardrobeItems > 0 ? Math.round((entry.count / totalWardrobeItems) * 100) : 0,
    }));

  const brandCounts = Array.from(rawBrandCounts.values())
    .sort((a, b) => b.count - a.count)
    .map((entry) => ({ brand: entry.display, count: entry.count }));

  const neutralShare = totalWardrobeItems > 0 ? neutralCount / totalWardrobeItems : 0;

  const gaps: WardrobeGapFinding[] = [];

  if (totalWardrobeItems > 0) {
    for (const key of CATEGORY_KEYS) {
      const count = categoryCounts[key];
      const def = CATEGORY_MAP[key];

      if (count === 0) {
        const isCoreGarment = key === "shoes" || key === "tops" || key === "bottoms";
        gaps.push({
          id: `missing-${key}`,
          type: "missing_category",
          category: key,
          title: `No ${def.label.toLowerCase()} logged yet`,
          description: `You currently have 0 items under ${def.label}.`,
          reasoning: isCoreGarment
            ? `${def.label} typically form the foundation of daily outfits. If you already own some, add them first before assuming you need to buy more.`
            : `No ${def.label.toLowerCase()} are registered. Depending on your climate and personal style, you may not need many—or even any—items here.`,
          priority: isCoreGarment ? "high" : "low",
        });
      } else if (totalWardrobeItems >= 5) {
        const share = count / totalWardrobeItems;
        if (share >= 0.45 && count >= 4) {
          gaps.push({
            id: `repetitive-${key}`,
            type: "repetitive_category",
            category: key,
            title: `${def.label} makes up ${Math.round(share * 100)}% of your logged wardrobe`,
            description: `${count} of your ${totalWardrobeItems} registered items are ${def.label.toLowerCase()}.`,
            reasoning:
              "A high concentration is fine if intentional, but pausing before adding similar pieces here can free budget for underrepresented areas.",
            priority: "medium",
          });
        }
      }
    }

    // Check subcategory concentration within non-empty categories
    for (const key of CATEGORY_KEYS) {
      const count = categoryCounts[key];
      if (count >= 3) {
        const def = CATEGORY_MAP[key];
        const distinctSubs = def.subcategories.filter(
          (sub) => (subcategoryCounts[sub] ?? 0) > 0,
        );
        if (distinctSubs.length === 1 && distinctSubs[0]) {
          gaps.push({
            id: `narrow-sub-${key}`,
            type: "limited_subcategories",
            category: key,
            title: `All ${def.label.toLowerCase()} are ${distinctSubs[0].toLowerCase()}`,
            description: `Every logged item in ${def.label} falls under one subcategory (${distinctSubs[0]}).`,
            reasoning:
              "Depending on your routine, introducing one alternate silhouette (for example, a different dress code or weather weight) could broaden outfit versatility.",
            priority: "medium",
          });
        }
      }
    }

    // Color balance check
    if (totalWardrobeItems >= 4 && colorCounts.length <= 2) {
      gaps.push({
        id: "color-variety-low",
        type: "color_balance",
        category: null,
        title: "Tight color palette",
        description: `Your ${totalWardrobeItems} logged items use only ${colorCounts.length} primary ${colorCounts.length === 1 ? "color" : "colors"}.`,
        reasoning:
          "A cohesive capsule palette can be intentional and easy to style. Consider adding a subtle complementary tone only if you want more outfit contrast.",
        priority: "low",
      });
    }
  }

  const normalizedColorMap = new Map<string, number>();
  for (const [k, v] of rawColorCounts.entries()) {
    normalizedColorMap.set(k, v.count);
  }

  const complementaryColors =
    totalWardrobeItems > 0
      ? COMPLEMENTARY_SUGGESTIONS.filter((s) =>
          s.trigger(normalizedColorMap, neutralShare),
        )
          .slice(0, 4)
          .map((s) => ({ color: s.color, reason: s.reason }))
      : [];

  // Evaluate active wishlist items against actual owned wardrobe
  const wishlistEvaluations: WishlistEvaluation[] = activeWishlist
    .map((wishlistItem) => {
      const matches = wardrobeItems
        .map((owned) => calculateSimilarity(wishlistItem, owned))
        .filter((m): m is SimilarityMatch => m !== null)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);

      const topScore = matches[0]?.score ?? 0;
      const categoryOwnedCount = categoryCounts[wishlistItem.category];
      const reasoning: string[] = [];

      let verdict: WishlistEvaluation["verdict"] = "distinct_addition";
      if (topScore >= 70) {
        verdict = "potential_duplicate";
        reasoning.push(
          `Closely overlaps with "${matches[0]?.wardrobeItem.name}" (${topScore}% match). Check whether this replaces a worn item or adds genuine utility.`,
        );
      } else if (topScore >= 45) {
        verdict = "complementary";
        reasoning.push(
          `Shares traits with ${matches.length} existing ${matches.length === 1 ? "piece" : "pieces"}, but differs enough to serve a distinct role.`,
        );
      } else if (categoryOwnedCount === 0 && totalWardrobeItems > 0) {
        reasoning.push(
          `Would be your first logged item in ${CATEGORY_MAP[wishlistItem.category].label}.`,
        );
      } else if (totalWardrobeItems === 0) {
        reasoning.push(
          "Your wardrobe has no registered items yet, so similarity cannot be evaluated until you log owned clothing.",
        );
      } else {
        reasoning.push(
          `Low overlap with your ${totalWardrobeItems} logged wardrobe items.`,
        );
      }

      // Color contribution note
      const candColorKey = normalizeText(wishlistItem.color);
      if (totalWardrobeItems > 0 && candColorKey && !normalizedColorMap.has(candColorKey)) {
        reasoning.push(
          `${wishlistItem.color} would introduce a new primary color to your logged collection.`,
        );
      }

      // Budget awareness
      const withinRemainingBudget =
        budgetSummary &&
        budgetSummary.remainingBudget !== null &&
        typeof wishlistItem.estimatedPrice === "number"
          ? wishlistItem.estimatedPrice <= budgetSummary.remainingBudget
          : null;
      const percentOfMonthlyBudget =
        budgetSummary &&
        budgetSummary.monthlyBudget > 0 &&
        typeof wishlistItem.estimatedPrice === "number"
          ? Math.round((wishlistItem.estimatedPrice / budgetSummary.monthlyBudget) * 100)
          : null;

      if (withinRemainingBudget === false) {
        reasoning.push("Exceeds your remaining monthly shopping budget.");
      }

      // Priority synthesis: respectful of user's own priority + duplicate check
      let priority: WishlistPriority = wishlistItem.priority;
      if (verdict === "potential_duplicate" && priority === "high") {
        priority = "low";
        reasoning.push(
          "Suggested priority lowered from High to Low because a close match is already logged.",
        );
      } else if (
        verdict === "distinct_addition" &&
        categoryOwnedCount === 0 &&
        totalWardrobeItems > 0 &&
        (wishlistItem.category === "shoes" ||
          wishlistItem.category === "tops" ||
          wishlistItem.category === "bottoms")
      ) {
        priority = "high";
      }

      return {
        wishlistItem,
        similarityScore: topScore,
        verdict,
        priority,
        matches,
        reasoning,
        budgetImpact: {
          withinRemainingBudget,
          percentOfMonthlyBudget,
        },
      };
    })
    .sort((a, b) => {
      const rank: Record<WishlistPriority, number> = { high: 0, medium: 1, low: 2 };
      return rank[a.priority] - rank[b.priority] || a.similarityScore - b.similarityScore;
    });

  return {
    totalWardrobeItems,
    totalWishlistItems: activeWishlist.length,
    categoryCounts,
    subcategoryCounts,
    colorCounts,
    brandCounts,
    neutralShare,
    gaps,
    complementaryColors,
    wishlistEvaluations,
  };
}
