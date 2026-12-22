"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Shirt, ShoppingBag, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, Panel } from "@/components/ui/primitives";
import { TiltCard } from "@/components/ui/gestures";
import { ColorDot, EmptyState, PageHeader } from "@/components/common/shared";
import { PRIORITY_TONE } from "@/lib/category-theme";
import { CATEGORY_MAP } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import { usePorma } from "@/providers/porma-provider";

export default function RecommendationsPage() {
  const { hydrated, profile, stats, analysisReport } = usePorma();

  const hasWardrobe = hydrated && stats.wardrobeCount > 0;
  const hasWishlist = hydrated && analysisReport.wishlistEvaluations.length > 0;

  return (
    <div className="space-y-9">
      <PageHeader
        eyebrow="Wardrobe Intelligence"
        title="Recommendations"
        description="Gap analysis, redundancy checks, priority cues, and complementary color notes calculated strictly from the items you have registered."
      />

      {!hasWardrobe && !hasWishlist ? (
        <EmptyState
          icon={Sparkles}
          title="Add items to unlock analysis"
          description="Japorms never fabricates wardrobe gaps or buying advice. Register the clothing and shoes you own—or save products to To Buy—to inspect real overlaps, missing categories, and color balance."
          primaryAction={
            <Link href="/wardrobe">
              <Button>
                <Shirt className="h-4 w-4" strokeWidth={1.6} />
                Open My Wardrobe
              </Button>
            </Link>
          }
          secondaryAction={
            <Link href="/to-buy">
              <Button variant="outline">
                <ShoppingBag className="h-4 w-4" strokeWidth={1.6} />
                Open To Buy
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-9">
          <section className="space-y-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-serif text-xl font-semibold tracking-tight text-ink">
                  Wishlist Evaluation & Overlap Check
                </h2>
                <p className="text-xs text-ink-muted">
                  Each active To Buy item is compared against your owned wardrobe by category, subcategory, color, brand, and descriptive terms.
                </p>
              </div>
              <Link
                href="/to-buy"
                className="text-xs font-medium text-olive hover:underline"
              >
                Manage To Buy
              </Link>
            </div>

            {!hasWishlist ? (
              <Panel className="p-6 text-sm text-ink-muted">
                Your To Buy queue is currently empty. Add a product you are considering to see how closely it overlaps with what you already own.
              </Panel>
            ) : (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {analysisReport.wishlistEvaluations.map((ev) => {
                  const item = ev.wishlistItem;
                  return (
                    <TiltCard key={item.id} maxTilt={2.5} glare={false}>
                      <Panel className="space-y-4 p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3.5">
                            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md border border-line bg-sand">
                              {item.imageUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={item.imageUrl}
                                  alt={item.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-ink-muted">
                                  <ShoppingBag className="h-5 w-5" strokeWidth={1.6} />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <h3 className="truncate text-sm font-semibold text-ink">
                                {item.name}
                              </h3>
                              <p className="text-xs text-ink-muted">
                                {CATEGORY_MAP[item.category].label}
                                {item.subcategory ? ` · ${item.subcategory}` : ""}
                                {item.estimatedPrice !== null
                                  ? ` · ${formatCurrency(item.estimatedPrice, profile.currency)}`
                                  : ""}
                              </p>
                              <div className="mt-1">
                                <ColorDot color={item.color} size="xs" showLabel />
                              </div>
                            </div>
                          </div>

                          <div className="flex shrink-0 flex-col items-end gap-1.5">
                            <Badge tone={PRIORITY_TONE[ev.priority]}>
                              {ev.priority} priority
                            </Badge>
                            <Badge
                              tone={
                                ev.verdict === "potential_duplicate"
                                  ? "rust"
                                  : ev.verdict === "complementary"
                                    ? "amber"
                                    : "olive"
                              }
                            >
                              {ev.verdict === "potential_duplicate"
                                ? `${ev.similarityScore}% overlap`
                                : ev.verdict === "complementary"
                                  ? `${ev.similarityScore}% related`
                                  : "Distinct"}
                            </Badge>
                          </div>
                        </div>

                        <ul className="space-y-1.5 border-t border-line pt-3 text-xs leading-relaxed text-ink-muted">
                          {ev.reasoning.map((line, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              {ev.verdict === "potential_duplicate" && idx === 0 ? (
                                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rust" strokeWidth={1.6} />
                              ) : (
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-olive" strokeWidth={1.6} />
                              )}
                              <span>{line}</span>
                            </li>
                          ))}
                        </ul>

                        {ev.matches.length > 0 ? (
                          <div className="space-y-2 rounded-lg border border-line bg-canvas p-3">
                            <p className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">
                              Closest Owned Items
                            </p>
                            {ev.matches.map((match) => (
                              <div
                                key={match.wardrobeItem.id}
                                className="flex items-center justify-between gap-2 text-xs"
                              >
                                <div className="min-w-0">
                                  <span className="font-medium text-ink">
                                    {match.wardrobeItem.name}
                                  </span>
                                  <span className="ml-1.5 text-ink-muted">
                                    ({match.reasons.join(" · ")})
                                  </span>
                                </div>
                                <span className="shrink-0 font-medium text-ink-muted tabular-nums">
                                  {match.score}%
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </Panel>
                    </TiltCard>
                  );
                })}
              </div>
            )}
          </section>

          <section className="space-y-4">
            <div>
              <h2 className="font-serif text-xl font-semibold tracking-tight text-ink">
                Wardrobe Gap & Balance Notes
              </h2>
              <p className="text-xs text-ink-muted">
                Lower item counts do not always mean you need to buy more. Every observation explains its reasoning.
              </p>
            </div>

            {!hasWardrobe ? (
              <Panel className="p-6 text-sm text-ink-muted">
                Log at least one owned wardrobe item to compute category and color gap notes.
              </Panel>
            ) : analysisReport.gaps.length === 0 ? (
              <Panel className="p-6 text-sm text-ink-muted">
                No major category concentration or missing-category alerts detected across your {stats.wardrobeCount} logged items.
              </Panel>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {analysisReport.gaps.map((gap) => (
                  <Panel key={gap.id} className="space-y-2 p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-ink">
                        {gap.title}
                      </h3>
                      <Badge tone={PRIORITY_TONE[gap.priority]}>
                        {gap.priority}
                      </Badge>
                    </div>
                    <p className="text-xs font-medium text-ink-muted">
                      {gap.description}
                    </p>
                    <p className="text-xs leading-relaxed text-ink-muted">
                      {gap.reasoning}
                    </p>
                  </Panel>
                ))}
              </div>
            )}
          </section>

          {analysisReport.complementaryColors.length > 0 ? (
            <section className="space-y-4">
              <div>
                <h2 className="font-serif text-xl font-semibold tracking-tight text-ink">
                  Possible Complementary Colors
                </h2>
                <p className="text-xs text-ink-muted">
                  Subjective pairing options based on the {Math.round(analysisReport.neutralShare * 100)}% neutral share of your logged wardrobe.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {analysisReport.complementaryColors.map((entry) => (
                  <TiltCard key={entry.color} maxTilt={3}>
                    <Panel className="h-full space-y-2 p-4">
                      <ColorDot color={entry.color} size="md" showLabel />
                      <p className="text-xs leading-relaxed text-ink-muted">
                        {entry.reason}
                      </p>
                    </Panel>
                  </TiltCard>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}
