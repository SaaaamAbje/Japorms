import Link from "next/link";
import type { Category } from "@/types";

export function DistributionBars({ data }: { data: { category: Category; count: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <ul>
      {data.map(({ category, count }) => (
        <li key={category}>
          <Link href={`/wardrobe?category=${encodeURIComponent(category)}`} className="grid min-h-11 grid-cols-[6.5rem_1fr_1.5rem] items-center gap-3 text-sm hover:bg-muted md:min-h-8">
            <span>{category}</span>
            <span className="h-2"><span className="block h-full bg-chart" style={{ width: `${(count / max) * 100}%` }} /></span>
            <span className="text-right tabular-nums">{count}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
