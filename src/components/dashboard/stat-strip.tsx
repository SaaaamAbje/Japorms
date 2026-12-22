import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { countGroup, GROUPS, totalPrice, type GroupName } from "@/lib/wardrobe";
import type { WardrobeItem } from "@/types";

export function StatStrip({ items }: { items: WardrobeItem[] }) {
  const stats = [
    { label: "Total items", value: items.length, href: "/wardrobe" },
    ...(Object.keys(GROUPS) as GroupName[]).map((g) => ({ label: g, value: countGroup(items, g), href: `/wardrobe?group=${g}` })),
  ];
  return (
    <div className="mb-10 border">
      <ul className="grid grid-cols-2 gap-px bg-border sm:grid-cols-3 xl:grid-cols-6">
        {stats.map((s) => (
          <li key={s.label} className="bg-card">
            <Link href={s.href} className="block px-4 py-3 hover:bg-muted">
              <span className="block font-serif text-2xl tabular-nums">{s.value}</span>
              <span className="block text-xs tracking-wide text-muted-foreground uppercase">{s.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="flex flex-wrap items-baseline justify-between gap-2 border-t bg-card px-4 py-3">
        <span className="text-xs tracking-wide text-muted-foreground uppercase">Total wardrobe value</span>
        <span className="font-serif text-2xl tabular-nums">{formatPrice(totalPrice(items))}</span>
      </p>
    </div>
  );
}
