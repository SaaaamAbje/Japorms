import { Pencil, Trash2 } from "lucide-react";
import { ProductImage } from "@/components/shared/product-image";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { formatDate, formatPrice } from "@/lib/format";
import type { WardrobeItem } from "@/types";

interface Props {
  item?: WardrobeItem;
  onClose: () => void;
  onEdit: (id: string) => void;
  onDelete: (item: WardrobeItem) => void;
}

export function ItemDetailDialog({ item, onClose, onEdit, onDelete }: Props) {
  return (
    <Dialog open={!!item} onOpenChange={(open) => !open && onClose()}>
      {item && (
        <DialogContent title={item.name} description={item.brand || "No brand recorded"}>
          <div className="grid gap-5 sm:grid-cols-2">
            <ProductImage item={item} className="mx-auto w-2/3 sm:w-full" />
            <dl className="divide-y self-start border-y text-sm">
              {[
                ["Category", item.category],
                ["Color", item.color],
                ["Size", item.size || "Not set"],
                ["Purchase price", item.price ? formatPrice(item.price) : "Not set"],
                ["Purchase date", item.purchasedAt ? formatDate(item.purchasedAt) : "Not set"],
                ["Date added", formatDate(item.addedAt)],
                ["Notes", item.notes ?? "None"],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-right">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="outline" onClick={() => onDelete(item)}><Trash2 />Delete</Button>
            <Button onClick={() => onEdit(item.id)}><Pencil />Edit</Button>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
