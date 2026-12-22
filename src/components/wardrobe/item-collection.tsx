import { ProductImage } from "@/components/shared/product-image";
import { formatDate, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Settings, WardrobeItem } from "@/types";

interface Props { items: WardrobeItem[]; onSelect: (id: string) => void }

export function ItemGrid({ items, onSelect, density }: Props & { density: Settings["density"] }) {
  return (
    <ul className={cn("grid gap-x-4 gap-y-8", density === "compact" ? "grid-cols-3 md:grid-cols-4 xl:grid-cols-6" : "grid-cols-2 md:grid-cols-3 xl:grid-cols-4")}>
      {items.map((item) => (
        <li key={item.id}>
          <button type="button" onClick={() => onSelect(item.id)} className="group block w-full text-left">
            <ProductImage item={item} />
            <span className="mt-2 block text-sm font-medium group-hover:underline">{item.name}</span>
            <span className="block text-xs text-muted-foreground">{item.brand || item.category} · {item.color}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function ItemList({ items, onSelect }: Props) {
  return (
    <ul className="divide-y border-y">
      {items.map((item) => (
        <li key={item.id}>
          <button type="button" onClick={() => onSelect(item.id)} className="grid w-full grid-cols-[3.5rem_1fr_auto] items-center gap-4 py-3 text-left hover:bg-muted md:grid-cols-[3.5rem_2fr_1fr_1fr_1fr_6rem]">
            <ProductImage item={item} />
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{item.name}</span>
              <span className="block text-xs text-muted-foreground">{item.brand}</span>
            </span>
            <span className="hidden text-sm md:block">{item.category}</span>
            <span className="hidden text-sm md:block">{item.color}</span>
            <span className="hidden text-sm text-muted-foreground md:block">{formatDate(item.addedAt)}</span>
            <span className="text-right text-sm tabular-nums">{item.price ? formatPrice(item.price) : "—"}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
