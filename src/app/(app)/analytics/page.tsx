"use client";

import * as React from "react";
import { BarChart3 } from "lucide-react";
import { Panel } from "@/components/ui/primitives";
import {
  ColorDot,
  EmptyState,
  MetricTile,
  PageHeader,
} from "@/components/common/shared";
import { CATEGORIES, CATEGORY_MAP } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/lib/utils";
import { usePorma } from "@/providers/porma-provider";

export default function AnalyticsPage() {
  const {
    hydrated,
    profile,
    stats,
    budgetSummary,
    analysisReport,
    purchaseHistory,
  } = usePorma();

  const emptyAll =
    !hydrated ||
    (stats.wardrobeCount === 0 &&
      stats.totalWishlistCount === 0 &&
      stats.purchaseCount === 0);

  return (
    <div className="space-y-9">
      <PageHeader
        eyebrow="Insights"
        title="Analytics"
        description="Live inventory composition, color balance, budget utilization, and purchase variance calculated strictly from your real records."
      />

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label="Total Wardrobe Value"
          value={formatCurrency(hydrated ? stats.wardrobeValue : 0, profile.currency)}
          hint={`${hydrated ? stats.wardrobeCount : 0} registered items`}
        />
        <MetricTile
          label="Spent This Month"
          value={formatCurrency(
            hydrated ? budgetSummary.spentThisMonth : 0,
            profile.currency,
          )}
          hint={`${hydrated ? budgetSummary.purchaseCountThisMonth : 0} purchases logged`}
          accent={budgetSummary.isOverBudget ? "rust" : "olive"}
        />
        <MetricTile
          label="Lifetime Purchase Total"
          value={formatCurrency(
            hydrated ? budgetSummary.totalLifetimeSpend : 0,
            profile.currency,
          )}
          hint={`${hydrated ? stats.purchaseCount : 0} historical records`}
        />
        <MetricTile
          label="Est. vs Actual Variance"
          value={
            hydrated && budgetSummary.estimatedVsActualVariance !== null
              ? `${budgetSummary.estimatedVsActualVariance > 0 ? "+" : ""}${formatCurrency(
                  budgetSummary.estimatedVsActualVariance,
                  profile.currency,
                )}`
              : "—"
          }
          hint="Negative means spent under estimate"
          accent={
            budgetSummary.estimatedVsActualVariance !== null &&
            budgetSummary.estimatedVsActualVariance <= 0
              ? "olive"
              : undefined
          }
        />
      </section>

      {emptyAll ? (
        <EmptyState
          icon={BarChart3}
          title="No analytics data yet"
          description="Your charts and spending summaries stay at zero until you register wardrobe items or complete purchases."
        />
      ) : (
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
          <Panel className="space-y-4 p-6">
            <div>
              <h2 className="font-serif text-xl font-semibold text-ink">
                Category Distribution
              </h2>
              <p className="text-xs text-ink-muted">
                Share of owned items by primary category.
              </p>
            </div>
            <div className="space-y-3.5">
              {CATEGORIES.map((cat) => {
                const count = analysisReport.categoryCounts[cat.key];
                const share =
                  stats.wardrobeCount > 0
                    ? Math.round((count / stats.wardrobeCount) * 100)
                    : 0;
                return (
                  <div key={cat.key} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-ink">{cat.label}</span>
                      <span className="text-ink-muted tabular-nums">
                        {count} · {share}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                      <div
                        className="h-full bg-olive"
                        style={{ width: `${share}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel className="space-y-4 p-6">
            <div>
              <h2 className="font-serif text-xl font-semibold text-ink">
                Primary Color Distribution
              </h2>
              <p className="text-xs text-ink-muted">
                {stats.wardrobeCount > 0
                  ? `${Math.round(analysisReport.neutralShare * 100)}% of logged items use neutral base colors.`
                  : "Register wardrobe items to see your color palette."}
              </p>
            </div>

            {analysisReport.colorCounts.length === 0 ? (
              <p className="text-xs text-ink-muted">No color records yet.</p>
            ) : (
              <div className="space-y-3">
                {analysisReport.colorCounts.slice(0, 8).map((entry) => (
                  <div key={entry.color} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <ColorDot color={entry.color} size="xs" showLabel />
                      <span className="text-ink-muted tabular-nums">
                        {entry.count} ({entry.share}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                      <div
                        className="h-full bg-ink/70"
                        style={{ width: `${entry.share}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <Panel className="space-y-4 p-6 lg:col-span-2">
            <div>
              <h2 className="font-serif text-xl font-semibold text-ink">
                Logged Brands
              </h2>
              <p className="text-xs text-ink-muted">
                Counts only brands you explicitly entered on wardrobe items.
              </p>
            </div>
            {analysisReport.brandCounts.length === 0 ? (
              <p className="text-xs text-ink-muted">No brands logged yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {analysisReport.brandCounts.map((b) => (
                  <span
                    key={b.brand}
                    className="rounded-md border border-line bg-canvas px-3 py-1.5 text-xs text-ink"
                  >
                    {b.brand}{" "}
                    <span className="text-ink-muted">({b.count})</span>
                  </span>
                ))}
              </div>
            )}
          </Panel>

          <Panel className="overflow-x-auto lg:col-span-2">
            <div className="border-b border-line p-6">
              <h2 className="font-serif text-xl font-semibold text-ink">
                Purchase History
              </h2>
              <p className="text-xs text-ink-muted">
                Recorded whenever you mark a wishlist item as purchased.
              </p>
            </div>

            {purchaseHistory.length === 0 ? (
              <div className="p-6 text-xs text-ink-muted">
                0 purchases recorded yet.
              </div>
            ) : (
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-canvas text-[11px] font-medium uppercase tracking-wide text-ink-muted">
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Item</th>
                    <th className="px-6 py-3">Category</th>
                    <th className="px-6 py-3">Store</th>
                    <th className="px-6 py-3 text-right">Estimated</th>
                    <th className="px-6 py-3 text-right">Actual</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {purchaseHistory.map((record) => (
                    <tr key={record.id} className="hover:bg-canvas/70">
                      <td className="px-6 py-3 text-xs text-ink-muted">
                        {formatDate(record.purchasedAt)}
                      </td>
                      <td className="px-6 py-3 font-medium text-ink">
                        {record.itemName}
                      </td>
                      <td className="px-6 py-3 text-xs text-ink-muted">
                        {CATEGORY_MAP[record.category].label}
                      </td>
                      <td className="px-6 py-3 text-xs text-ink-muted">
                        {record.storeName || "—"}
                      </td>
                      <td className="px-6 py-3 text-right text-xs text-ink-muted tabular-nums">
                        {record.estimatedPrice !== null
                          ? formatCurrency(record.estimatedPrice, record.currency)
                          : "—"}
                      </td>
                      <td className="px-6 py-3 text-right text-xs font-medium text-ink tabular-nums">
                        {formatCurrency(record.actualPrice, record.currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Panel>
        </div>
      )}
    </div>
  );
}
