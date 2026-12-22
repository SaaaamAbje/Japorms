"use client";

import Link from "next/link";
import { Shirt } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { DistributionBars } from "@/components/shared/distribution-bars";
import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/shared/section";
import { SuggestionList } from "@/components/shared/suggestion-list";
import { useStore } from "@/components/store-provider";
import { essentials } from "@/data/recommendations";
import { categoryStats, newestFirst } from "@/lib/wardrobe";
import { RecentItems } from "./recent-items";
import { StatStrip } from "./stat-strip";
import { WishlistOverview } from "./wishlist-overview";

export function DashboardView() {
  const { wardrobe, wishlist, settings } = useStore();
  return (
    <>
      <PageHeader title="Overview" description="Your wardrobe and shopping list at a glance." />
      <StatStrip items={wardrobe} />
      <Section title="Recently added" href="/wardrobe" linkLabel="View wardrobe" className="mb-12">
        {wardrobe.length > 0 ? (
          <RecentItems items={newestFirst(wardrobe).slice(0, 4)} />
        ) : (
          <EmptyState icon={Shirt} title="No clothing yet" description="Your pieces appear here once you add them.">
            <Button asChild><Link href="/wardrobe">Add your first item</Link></Button>
          </EmptyState>
        )}
      </Section>
      <div className="grid gap-x-10 gap-y-12 lg:grid-cols-2">
        <Section title="By category" href="/analytics" linkLabel="Analytics">
          <DistributionBars data={categoryStats(wardrobe)} />
        </Section>
        <Section title="To buy" href="/to-buy" linkLabel="Open list">
          <WishlistOverview items={wishlist} budget={settings.monthlyBudget} />
        </Section>
        <Section title="Suggested purchases (sample)" href="/recommendations" linkLabel="All suggestions" className="lg:col-span-2">
          <SuggestionList suggestions={essentials.slice(0, 2)} />
        </Section>
      </div>
    </>
  );
}
