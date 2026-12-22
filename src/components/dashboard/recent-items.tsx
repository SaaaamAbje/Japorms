import Link from "next/link";
import { ProductImage } from "@/components/shared/product-image";
import { formatDate } from "@/lib/format";
import type { WardrobeItem } from "@/types";

export function RecentItems({ items }: { items: WardrobeItem[] }) {
  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {items.map((item) => (
        <li key={item.id}>
          <Link href={`/wardrobe?item=${item.id}`} className="group block">
            <ProductImage item={item} />
            <p className="mt-2 text-sm font-medium group-hover:underline">{item.name}</p>
            <p className="text-xs text-muted-foreground">Added {formatDate(item.addedAt)}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
