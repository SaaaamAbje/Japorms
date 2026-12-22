import { Pencil, Trash2 } from "lucide-react";
import { ProductImage } from "@/components/shared/product-image";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { formatDate, formatPrice } from "@/lib/format";
import { STATUSES, type PurchaseStatus, type WishlistItem } from "@/types";

interface Props { item: WishlistItem; onStatus: (status: PurchaseStatus) => void; onEdit: () => void; onRemove: () => void }

export function WishlistCard({ item, onStatus, onEdit, onRemove }: Props) {
  return (
    <article className="flex flex-col">
      <ProductImage item={item} />
      <div className="mt-3 flex-1">
        <p className="text-xs tracking-wide text-muted-foreground uppercase">{item.priority} priority</p>
        <h3 className="mt-1 text-sm font-medium break-words">{item.name}</h3>
        <p className="text-xs text-muted-foreground">{item.brand || "No brand"} · {item.category}</p>
        <p className="mt-1 font-serif text-lg">{formatPrice(item.price)}</p>
        <p className="text-xs text-muted-foreground">Added {formatDate(item.addedAt)}</p>
      </div>
      <div className="mt-3 flex flex-wrap justify-end gap-1">
        <NativeSelect className="basis-full" aria-label={`Purchase status of ${item.name}`} value={item.status} onChange={(e) => onStatus(e.target.value as PurchaseStatus)}>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </NativeSelect>
        <Button variant="outline" size="icon" aria-label={`Edit ${item.name}`} onClick={onEdit}><Pencil /></Button>
        <Button variant="outline" size="icon" aria-label={`Remove ${item.name}`} onClick={onRemove}><Trash2 /></Button>
      </div>
    </article>
  );
}
