import { ProductImage } from "@/components/shared/product-image";
import { formatPrice } from "@/lib/format";
import { newestFirst, openWishlist, totalPrice } from "@/lib/wardrobe";
import type { WishlistItem } from "@/types";

export function WishlistOverview({ items, budget }: { items: WishlistItem[]; budget: number }) {
  const open = openWishlist(items);
  return (
    <>
      <p className="text-sm text-muted-foreground">
        {open.length} to buy · {formatPrice(totalPrice(open))} estimated · {budget > 0 ? `${formatPrice(budget)} monthly budget` : "no budget set"}
      </p>
      {open.length === 0 ? (
        <p className="py-6 text-sm">
          {items.length === 0 ? "Nothing on your wishlist yet. Capture or add something you want to buy." : "Everything on your list is marked purchased."}
        </p>
      ) : (
        <ul className="mt-2 divide-y">
          {newestFirst(open).slice(0, 4).map((item) => (
            <li key={item.id} className="flex items-center gap-3 py-3">
              <ProductImage item={item} className="w-12 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{item.name}</p>
                <p className="text-xs text-muted-foreground">{item.priority} priority · {item.status}</p>
              </div>
              <span className="text-sm tabular-nums">{formatPrice(item.price)}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
