"use client";

import Link from "next/link";
import { Receipt, Shirt } from "lucide-react";
import { DistributionBars } from "@/components/shared/distribution-bars";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/shared/section";
import { useStore } from "@/components/store-provider";
import { Button } from "@/components/ui/button";
import { formatDate, formatPrice } from "@/lib/format";
import { categoryStats, countGroup, GROUPS, totalPrice } from "@/lib/wardrobe";

export function AnalyticsView() {
  const { wardrobe } = useStore();
  const stats = categoryStats(wardrobe);
  const total = totalPrice(wardrobe);
  const share = (n: number) => `${Math.round((n / Math.max(1, wardrobe.length)) * 100)}%`;
  const groups = [
    ...(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).map((g) => ({ label: g as string, count: countGroup(wardrobe, g) })),
  ];

  const history = wardrobe
    .filter((i) => i.purchasedAt)
    .sort((a, b) => b.purchasedAt!.localeCompare(a.purchasedAt!));

  if (wardrobe.length === 0) {
    return (
      <>
        <PageHeader title="Analytics" description="How your collection is made up." />
        <EmptyState icon={Shirt} title="Nothing to analyze yet" description="Add your clothes to see distribution, value and purchase history.">
          <Button asChild><Link href="/wardrobe?add=1">Add Your First Item</Link></Button>
        </EmptyState>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Analytics" description="How the collection is made up." />
      <div className="grid gap-x-10 gap-y-12 lg:grid-cols-2">
        <Section title="Wardrobe distribution">
          <ul className="divide-y">
            {groups.map((g) => (
              <li key={g.label} className="flex justify-between py-3 text-sm">
                <span>{g.label}</span>
                <span className="tabular-nums">{g.count} <span className="inline-block w-12 text-right text-muted-foreground">{share(g.count)}</span></span>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Items per category">
          <DistributionBars data={stats} />
        </Section>
        <Section title="Total wardrobe value">
          <p className="font-serif text-3xl">{formatPrice(total)}</p>
          <p className="mb-3 text-xs text-muted-foreground">Sum of the purchase prices you entered.</p>
          <table className="w-full text-sm">
            <caption className="sr-only">Estimated value by category</caption>
            <thead className="sr-only"><tr><th>Category</th><th>Value</th></tr></thead>
            <tbody className="divide-y">
              {stats.filter((s) => s.count > 0).sort((a, b) => b.value - a.value).map((s) => (
                <tr key={s.category}>
                  <td className="py-2.5">{s.category}</td>
                  <td className="py-2.5 text-right tabular-nums">{formatPrice(s.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
        <Section title="Purchase history">
          {history.length === 0 ? (
            <EmptyState icon={Receipt} title="No purchase history yet" description="Add a purchase date to an item in your wardrobe and it appears here.">
              <Button asChild variant="outline"><Link href="/wardrobe">Go to My Wardrobe</Link></Button>
            </EmptyState>
          ) : (
            <ul className="divide-y">
              {history.map((item) => (
                <li key={item.id}>
                  <Link href={`/wardrobe?item=${item.id}`} className="flex justify-between gap-4 py-3 text-sm hover:bg-muted">
                    <span><span className="block font-medium">{item.name}</span><span className="text-muted-foreground">{formatDate(item.purchasedAt!)}</span></span>
                    <span className="tabular-nums">{item.price ? formatPrice(item.price) : "No price"}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </>
  );
}
