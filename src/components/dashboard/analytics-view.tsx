"use client";

import Link from "next/link";
import { Receipt } from "lucide-react";
import { DemoNotice } from "@/components/shared/demo-notice";
import { DistributionBars } from "@/components/shared/distribution-bars";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/shared/section";
import { useStore } from "@/components/store-provider";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { categoryStats, countGroup, GROUPS, totalPrice } from "@/lib/wardrobe";

export function AnalyticsView() {
  const { wardrobe } = useStore();
  const stats = categoryStats(wardrobe);
  const total = totalPrice(wardrobe);
  const share = (n: number) => `${Math.round((n / Math.max(1, wardrobe.length)) * 100)}%`;
  const groups = [
    ...(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).map((g) => ({ label: g as string, count: countGroup(wardrobe, g) })),
    { label: "Accessories", count: wardrobe.filter((i) => i.category === "Accessories").length },
  ];

  return (
    <>
      <PageHeader title="Analytics" description="How the collection is made up." />
      <DemoNotice>Figures come from the items you have added. Items without a price count as ₱0 toward value.</DemoNotice>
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
        <Section title="Estimated wardrobe value">
          <p className="mb-3 font-serif text-3xl">{formatPrice(total)}</p>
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
          <EmptyState icon={Receipt} title="Not tracked yet" description="Purchase history is not built yet. Marking a wishlist item as purchased does not record it here.">
            <Button asChild variant="outline"><Link href="/to-buy">Go to To Buy</Link></Button>
          </EmptyState>
        </Section>
      </div>
    </>
  );
}
