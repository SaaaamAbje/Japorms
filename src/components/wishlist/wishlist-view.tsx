"use client";

import { useState } from "react";
import { Camera, Plus, ShoppingBag } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { useStore } from "@/components/store-provider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { NativeSelect } from "@/components/ui/native-select";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/format";
import { newestFirst, openWishlist, totalPrice } from "@/lib/wardrobe";
import { PRIORITIES, STATUSES, type WishlistItem } from "@/types";
import { AddItemForm } from "./add-item-form";
import { WishlistCard } from "./wishlist-card";

export function WishlistView() {
  const { wishlist, settings, setWishStatus, removeWish, addWish, resetCount } = useStore();
  const [dialog, setDialog] = useState<"add" | "capture" | null>(null);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<WishlistItem | null>(null);
  const [removed, setRemoved] = useState<{ item: WishlistItem; at: number } | null>(null);

  const q = query.trim().toLowerCase();
  const items = newestFirst(wishlist).filter(
    (i) => (!status || i.status === status) && (!priority || i.priority === priority) && `${i.name} ${i.brand} ${i.category}`.toLowerCase().includes(q),
  );
  const planned = totalPrice(openWishlist(wishlist));
  const over = planned - settings.monthlyBudget;

  return (
    <>
      <PageHeader title="To Buy" description="Pieces you are considering, with priority and progress.">
        <Button variant="outline" onClick={() => setDialog("add")}><Plus />Add manually</Button>
        <Button onClick={() => setDialog("capture")}><Camera />Capture Item</Button>
      </PageHeader>

      <p className="mb-6 text-sm">
        {formatPrice(planned)} still to buy
        {settings.monthlyBudget > 0 ? (
          <span className="text-muted-foreground"> · {formatPrice(settings.monthlyBudget)} monthly budget · {over > 0 ? `${formatPrice(over)} over` : `${formatPrice(-over)} remaining`}</span>
        ) : (
          <span className="text-muted-foreground"> · no budget set</span>
        )}
      </p>

      <div className="mb-6 grid grid-cols-2 gap-2 md:grid-cols-[1fr_11rem_11rem]">
        <Input type="search" aria-label="Search wishlist" placeholder="Search your list" value={query} onChange={(e) => setQuery(e.target.value)} className="col-span-2 md:col-span-1" />
        <NativeSelect aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </NativeSelect>
        <NativeSelect aria-label="Filter by priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </NativeSelect>
      </div>

      <div role="status">
        {removed && removed.at === resetCount && (
          <div className="mb-6 flex items-center justify-between gap-3 bg-accent px-4 py-2 text-sm">
            <span>Removed {removed.item.name}.</span>
            <Button variant="link" size="sm" onClick={() => { addWish(removed.item); setRemoved(null); }}>Undo</Button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        wishlist.length === 0 ? (
          <EmptyState icon={ShoppingBag} title="Nothing on your wishlist yet." description="Capture or add something you want to buy.">
            <Button onClick={() => setDialog("add")}><Plus />Add an item</Button>
          </EmptyState>
        ) : (
          <EmptyState icon={ShoppingBag} title="No matching items" description="Try a different search or filter.">
            <Button onClick={() => { setQuery(""); setStatus(""); setPriority(""); }}>Clear filters</Button>
          </EmptyState>
        )
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <li key={item.id} className="flex min-w-0 flex-col [&>article]:flex-1">
              <WishlistCard item={item} onStatus={(s) => setWishStatus(item.id, s)} onEdit={() => setEditing(item)} onRemove={() => { removeWish(item.id); setRemoved({ item, at: resetCount }); }} />
            </li>
          ))}
        </ul>
      )}

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        {editing && (
          <DialogContent title="Edit wishlist item" description="Saved in this browser on this device.">
            <AddItemForm item={editing} onDone={() => setEditing(null)} />
          </DialogContent>
        )}
      </Dialog>

      <Dialog open={dialog !== null} onOpenChange={(open) => !open && setDialog(null)}>
        {dialog === "add" && (
          <DialogContent title="Add an item" description="Enter the details of something you want to buy.">
            <AddItemForm onDone={() => { setDialog(null); setQuery(""); setStatus(""); setPriority(""); }} />
          </DialogContent>
        )}
        {dialog === "capture" && (
          <DialogContent title="Capture Item" description="Camera capture is not built yet. It is planned for a later phase.">
            <p className="text-sm">For now, enter the item by hand. You can attach an existing image in the form.</p>
            <div className="mt-6 flex justify-end gap-2">
              <DialogClose asChild><Button variant="outline">Close</Button></DialogClose>
              <Button onClick={() => setDialog("add")}>Add manually</Button>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
