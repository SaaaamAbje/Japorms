"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, SearchX, Shirt } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { useStore } from "@/components/store-provider";
import { Button } from "@/components/ui/button";
import { filterAndSort, SORTS, type SortKey } from "@/lib/wardrobe";
import { ClothingForm } from "./clothing-form";
import { ItemGrid, ItemList } from "./item-collection";
import { ItemDetailDialog } from "./item-detail-dialog";
import { WardrobeToolbar, type Filters } from "./wardrobe-toolbar";

const PARAMS = { query: "q", category: "category", color: "color", sort: "sort", view: "view", item: "item" } as const;

/** Filters live in the URL, so links, search and the back button all agree. */
export function WardrobeView() {
  const { wardrobe, settings, removeClothing } = useStore();
  // null: closed, "new": adding, otherwise the id being edited.
  const [editing, setEditing] = useState<string | null>(null);
  const params = useSearchParams();
  const sort = params.get("sort");
  const filters: Filters = {
    query: params.get("q") ?? "",
    category: params.get("category") ?? "",
    color: params.get("color") ?? "",
    sort: sort && Object.hasOwn(SORTS, sort) ? (sort as SortKey) : "newest",
    view: params.get("view") === "list" ? "list" : "grid",
  };

  function update(patch: Partial<Filters> & { item?: string }) {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(patch)) {
      const name = PARAMS[key as keyof typeof PARAMS];
      if (value) next.set(name, value);
      else next.delete(name);
    }
    const query = next.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  }

  const items = filterAndSort(wardrobe, filters);

  const editItem = wardrobe.find((i) => i.id === editing);

  return (
    <>
      {wardrobe.length === 0 ? (
        <EmptyState icon={Shirt} title="Your wardrobe is empty" description="Add your first piece with a photo and a few details.">
          <Button onClick={() => setEditing("new")}><Plus />Add clothing</Button>
        </EmptyState>
      ) : (
        <>
          <div className="mb-4 flex justify-end">
            <Button onClick={() => setEditing("new")}><Plus />Add clothing</Button>
          </div>
          <WardrobeToolbar filters={filters} onChange={update} />
          <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">{items.length} of {wardrobe.length} items</p>
          {items.length === 0 ? (
            <EmptyState icon={SearchX} title="No matching items" description="Nothing in your wardrobe matches these filters.">
              <Button onClick={() => update({ query: "", category: "", color: "" })}>Clear filters</Button>
            </EmptyState>
          ) : filters.view === "grid" ? (
            <ItemGrid items={items} density={settings.density} onSelect={(item) => update({ item })} />
          ) : (
            <ItemList items={items} onSelect={(item) => update({ item })} />
          )}
        </>
      )}
      <ItemDetailDialog
        item={editing ? undefined : wardrobe.find((i) => i.id === params.get("item"))}
        onClose={() => update({ item: "" })}
        onEdit={(id) => { update({ item: "" }); setEditing(id); }}
        onDelete={async (item) => {
          if (window.confirm(`Delete "${item.name}" from your wardrobe? This cannot be undone.`) && (await removeClothing(item.id))) update({ item: "" });
        }}
      />
      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        {editing !== null && (
          <DialogContent title={editItem ? "Edit item" : "Add clothing"} description="Saved in this browser on this device.">
            <ClothingForm item={editItem} onDone={() => setEditing(null)} />
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
