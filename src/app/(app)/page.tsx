"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Plus,
  Shirt,
  ShoppingBag,
  Sparkles,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, Panel } from "@/components/ui/primitives";
import { MagneticWrap } from "@/components/ui/gestures";
import {
  ColorDot,
  EmptyState,
  MetricTile,
  PageHeader,
} from "@/components/common/shared";
import { WardrobeFormDialog } from "@/components/wardrobe/wardrobe-form-dialog";
import { PRIORITY_TONE } from "@/lib/category-theme";
import { CATEGORIES, CATEGORY_MAP } from "@/lib/constants";
import { formatCurrency, formatMonthYear } from "@/lib/utils";
import { usePorma } from "@/providers/porma-provider";

export default function DashboardPage() {
  const {
    hydrated,
    profile,
    stats,
    budgetSummary,
    analysisReport,
    wardrobeItems,
    wishlistItems,
    addWardrobeItem,
  } = usePorma();
  const [addOpen, setAddOpen] = React.useState(false);

  const recentWardrobe = wardrobeItems.slice(0, 4);
  const activeWishlist = wishlistItems
    .filter((i) => i.status === "considering" || i.status === "planned")
    .slice(0, 4);

  const displayCount = (n: number) => (hydrated ? String(n) : "0");
  const displayMoney = (n: number) =>
    formatCurrency(hydrated ? n : 0, profile.currency);

  return (
    <div className="space-y-9">
      <PageHeader
        eyebrow="Overview"
        title="Your personal wardrobe, clearly organized."
        description="Track every piece you own, capture items you are considering, and make measured buying decisions."
        actions={
          <>
            <MagneticWrap>
              <Link href="/to-buy?capture=1">
                <Button variant="outline">
                  <Camera className="h-4 w-4" strokeWidth={1.6} />
                  Capture Item
                </Button>
              </Link>
            </MagneticWrap>
            <MagneticWrap>
              <Button onClick={() => setAddOpen(true)}>
                <Plus className="h-4 w-4" strokeWidth={1.6} />
                Add Wardrobe Item
              </Button>
            </MagneticWrap>
          </>
        }
      />

      <section
        aria-label="Inventory summary"
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
      >
        <MetricTile
          label="Wardrobe"
          value={`${displayCount(stats.wardrobeCount)} ${
            stats.wardrobeCount === 1 ? "item" : "items"
          }`}
          hint="Registered owned pieces"
        />
        <MetricTile
          label="Wishlist"
          value={`${displayCount(stats.activeWishlistCount)} ${
            stats.activeWishlistCount === 1 ? "item" : "items"
          }`}
          hint="Active To Buy entries"
          accent="olive"
        />
        <MetricTile
          label="Purchase History"
          value={`${displayCount(stats.purchaseCount)} ${
            stats.purchaseCount === 1 ? "item" : "items"
          }`}
          hint="Completed purchases logged"
        />
        <MetricTile
          label="Wardrobe Value"
          value={displayMoney(stats.wardrobeValue)}
          hint="Sum of logged purchase prices"
        />
      </section>

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-3">
        <div className="space-y-7 lg:col-span-2">
          <Panel className="p-6">
            <div className="mb-5 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-xl font-semibold tracking-tight text-ink">
                  Wardrobe Breakdown
                </h2>
                <p className="text-xs text-ink-muted">
                  Actual distribution across your five categories.
                </p>
              </div>
              <Link
                href="/wardrobe"
                className="inline-flex items-center gap-1 text-xs font-medium text-olive hover:underline"
              >
                Open wardrobe
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
              </Link>
            </div>

            <div className="space-y-3.5">
              {CATEGORIES.map((cat) => {
                const count = hydrated ? analysisReport.categoryCounts[cat.key] : 0;
                const percent =
                  stats.wardrobeCount > 0
                    ? Math.round((count / stats.wardrobeCount) * 100)
                    : 0;
                return (
                  <div key={cat.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-ink">{cat.label}</span>
                      <span className="text-xs text-ink-muted tabular-nums">
                        {count} {count === 1 ? "item" : "items"} ({percent}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                      <div
                        className="h-full bg-olive transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel className="p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold tracking-tight text-ink">
                Recently Registered
              </h2>
              {recentWardrobe.length > 0 ? (
                <Link
                  href="/wardrobe"
                  className="inline-flex items-center gap-1 text-xs font-medium text-olive hover:underline"
                >
                  View all
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                </Link>
              ) : null}
            </div>

            {!hydrated || recentWardrobe.length === 0 ? (
              <EmptyState
                icon={Shirt}
                title="Your wardrobe starts empty"
                description="No sample clothing is preloaded. Add the shoes, tops, bottoms, outerwear, or accessories you actually own."
                primaryAction={
                  <Button onClick={() => setAddOpen(true)}>
                    <Plus className="h-4 w-4" strokeWidth={1.6} />
                    Register First Item
                  </Button>
                }
                secondaryAction={
                  <Link href="/to-buy?capture=1">
                    <Button variant="outline">
                      <Camera className="h-4 w-4" strokeWidth={1.6} />
                      Capture Something to Buy
                    </Button>
                  </Link>
                }
                className="py-12"
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {recentWardrobe.map((item) => (
                  <Link
                    key={item.id}
                    href="/wardrobe"
                    className="group flex items-center gap-4 rounded-lg border border-line bg-canvas p-3 transition-colors hover:border-[#D5D3CD] hover:bg-surface"
                  >
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md border border-line bg-sand">
                      {item.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-ink-muted">
                          <Shirt className="h-5 w-5" strokeWidth={1.6} />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="truncate text-sm font-medium text-ink">
                        {item.name}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {CATEGORY_MAP[item.category].label} · {item.subcategory}
                      </p>
                      <ColorDot color={item.primaryColor} size="xs" showLabel />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Panel>
        </div>

        <div className="space-y-7">
          <Panel className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-olive" strokeWidth={1.6} />
                <h2 className="font-serif text-lg font-semibold text-ink">
                  Monthly Budget
                </h2>
              </div>
              <Link
                href="/settings"
                className="text-xs font-medium text-olive hover:underline"
              >
                Configure
              </Link>
            </div>

            <p className="text-xs text-ink-muted">{formatMonthYear()}</p>

            {budgetSummary.monthlyBudget > 0 ? (
              <div className="mt-4 space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-ink-muted">Spent this month</span>
                  <span className="text-sm font-medium text-ink tabular-nums">
                    {formatCurrency(budgetSummary.spentThisMonth, profile.currency)}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                  <div
                    className={`h-full transition-all ${
                      budgetSummary.isOverBudget ? "bg-rust" : "bg-olive"
                    }`}
                    style={{
                      width: `${Math.min(100, budgetSummary.utilizationPercent ?? 0)}%`,
                    }}
                  />
                </div>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-ink-muted">
                    Budget: {formatCurrency(budgetSummary.monthlyBudget, profile.currency)}
                  </span>
                  <span
                    className={
                      budgetSummary.isOverBudget
                        ? "font-medium text-rust"
                        : "font-medium text-olive"
                    }
                  >
                    {budgetSummary.isOverBudget
                      ? `Over by ${formatCurrency(
                          Math.abs(budgetSummary.remainingBudget ?? 0),
                          profile.currency,
                        )}`
                      : `${formatCurrency(
                          budgetSummary.remainingBudget ?? 0,
                          profile.currency,
                        )} left`}
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-lg border border-dashed border-line bg-canvas p-4 text-xs text-ink-muted">
                No monthly budget set yet. Spent this month:{" "}
                <span className="font-medium text-ink">
                  {displayMoney(budgetSummary.spentThisMonth)}
                </span>
                . Configure a target in Settings.
              </div>
            )}
          </Panel>

          <Panel className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-olive" strokeWidth={1.6} />
                <h2 className="font-serif text-lg font-semibold text-ink">
                  To Buy Queue
                </h2>
              </div>
              <Link
                href="/to-buy"
                className="text-xs font-medium text-olive hover:underline"
              >
                Open list
              </Link>
            </div>

            {activeWishlist.length === 0 ? (
              <p className="text-xs leading-relaxed text-ink-muted">
                Your wishlist is empty. Capture shoes or clothing you spot in-store
                to compare against what you already own.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {activeWishlist.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-line bg-canvas px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">
                        {item.name}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {item.estimatedPrice !== null
                          ? formatCurrency(item.estimatedPrice, profile.currency)
                          : "No price added"}
                      </p>
                    </div>
                    <Badge tone={PRIORITY_TONE[item.priority]}>
                      {item.priority}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel className="p-6">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-olive" strokeWidth={1.6} />
              <h2 className="font-serif text-lg font-semibold text-ink">
                Wardrobe Signals
              </h2>
            </div>

            {analysisReport.gaps.length === 0 ? (
              <p className="text-xs leading-relaxed text-ink-muted">
                Once you register owned items, Japorms highlights gaps, overlaps,
                and complementary color notes here.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {analysisReport.gaps.slice(0, 3).map((gap) => (
                  <li
                    key={gap.id}
                    className="rounded-lg border border-line bg-canvas p-3"
                  >
                    <p className="text-xs font-medium text-ink">{gap.title}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
                      {gap.description}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            <Link
              href="/recommendations"
              className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-olive hover:underline"
            >
              View full analysis
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            </Link>
          </Panel>
        </div>
      </div>

      <WardrobeFormDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        currency={profile.currency}
        onSave={async (input) => {
          await addWardrobeItem(input);
        }}
      />
    </div>
  );
}
