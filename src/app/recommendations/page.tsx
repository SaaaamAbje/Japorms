import type { Metadata } from "next";
import Link from "next/link";
import { DemoNotice } from "@/components/shared/demo-notice";
import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/shared/section";
import { SuggestionList } from "@/components/shared/suggestion-list";
import { essentials, recommendedCategories, suggestedColors, wardrobeGaps } from "@/data/recommendations";
import { formatPrice } from "@/lib/format";
import { COLORS, PRIORITIES } from "@/types";

export const metadata: Metadata = { title: "Recommendations" };

export default function RecommendationsPage() {
  const ranked = [...essentials].sort((a, b) => PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority));
  return (
    <>
      <PageHeader title="Recommendations" description="Ideas for rounding out a wardrobe." />
      <DemoNotice><strong>Sample recommendations.</strong> These are written examples. Your wardrobe has not been analyzed.</DemoNotice>
      <div className="grid gap-x-10 gap-y-12 lg:grid-cols-2">
        <Section title="Common essentials" className="lg:col-span-2">
          <SuggestionList suggestions={essentials} />
        </Section>
        <Section title="Recommended categories">
          <ul className="divide-y">
            {recommendedCategories.map(({ category, note }) => (
              <li key={category}>
                <Link href={`/wardrobe?category=${encodeURIComponent(category)}`} className="block py-3 hover:bg-muted">
                  <span className="block text-sm font-medium">{category}</span>
                  <span className="block text-sm text-muted-foreground">{note}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Suggested colors">
          <ul className="divide-y">
            {suggestedColors.map(({ color, note }) => (
              <li key={color} className="flex items-center gap-4 py-3">
                <span aria-hidden className="size-10 shrink-0 border border-input" style={{ background: COLORS[color] }} />
                <span><span className="block text-sm font-medium">{color}</span><span className="block text-sm text-muted-foreground">{note}</span></span>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Gaps worth checking">
          <ul className="divide-y">
            {wardrobeGaps.map((gap) => (
              <li key={gap.title} className="py-3">
                <p className="text-sm font-medium">{gap.title}</p>
                <p className="text-sm text-muted-foreground">{gap.detail}</p>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Purchase priorities">
          <ol className="divide-y">
            {ranked.map((s, i) => (
              <li key={s.id} className="flex items-baseline gap-4 py-3 text-sm">
                <span className="font-serif text-lg">{i + 1}</span>
                <span className="flex-1"><span className="block font-medium">{s.name}</span><span className="text-muted-foreground">{s.priority} priority</span></span>
                <span className="tabular-nums">{formatPrice(s.estimatedPrice)}</span>
              </li>
            ))}
          </ol>
        </Section>
      </div>
    </>
  );
}
