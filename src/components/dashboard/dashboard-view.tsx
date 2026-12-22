"use client";

import Link from "next/link";
import { Shirt } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { DistributionBars } from "@/components/shared/distribution-bars";
import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/shared/section";
import { useStore } from "@/components/store-provider";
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
          <EmptyState icon={Shirt} title="Your wardrobe starts here." description="Add the clothes and shoes you currently own to start organizing your personal collection.">
            <Button asChild><Link href="/wardrobe?add=1">Add Your First Item</Link></Button>
          </EmptyState>
        )}
      </Section>
      <div className="grid gap-x-10 gap-y-12 lg:grid-cols-2">
        <Section title="By category" href="/analytics" linkLabel="Analytics">
          {wardrobe.length > 0 ? (
            <DistributionBars data={categoryStats(wardrobe)} />
          ) : (
            <p className="py-6 text-sm text-muted-foreground">No categories to compare yet. Add clothing to see the breakdown.</p>
          )}
        </Section>
        <Section title="To buy" href="/to-buy" linkLabel="Open list">
          <WishlistOverview items={wishlist} budget={settings.monthlyBudget} />
        </Section>
      </div>
    </>
  );
}
