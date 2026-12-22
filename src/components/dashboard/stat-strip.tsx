import { countGroup, GROUPS } from "@/lib/wardrobe";
import type { WardrobeItem } from "@/types";

export function StatStrip({ items }: { items: WardrobeItem[] }) {
  const stats = [
    { label: "Total items", value: items.length },
    ...(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).map((g) => ({ label: g, value: countGroup(items, g) })),
  ];
  return (
    <dl className="mb-10 grid grid-cols-2 gap-px border bg-border sm:grid-cols-5">
      {stats.map((s, i) => (
        <div key={s.label} className={`flex flex-col-reverse bg-card px-4 py-3 ${i === 0 ? "col-span-2 sm:col-span-1" : ""}`}>
          <dt className="text-xs tracking-wide text-muted-foreground uppercase">{s.label}</dt>
          <dd className="font-serif text-2xl tabular-nums">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
