"use client";

import { useState } from "react";
import { countGroup, GROUPS, type GroupName } from "@/lib/wardrobe";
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
import { GroupTabs, WardrobeToolbar, type Filters } from "./wardrobe-toolbar";

const GROUP_TEXT: Record<GroupName, string> = {
  Shoes: "Add the shoes you own, such as sneakers, boots or sandals.",
  Tops: "Add your T-shirts, shirts, sweatshirts and hoodies.",
  Bottoms: "Add your shorts, jeans and trousers.",
  Outerwear: "Add your jackets.",
  Accessories: "Add belts, caps, bags and other accessories.",
};

const PARAMS = { group: "group", query: "q", category: "category", color: "color", sort: "sort", view: "view", item: "item", add: "add" } as const;

/** Filters live in the URL, so links, search and the back button all agree. */
export function WardrobeView() {
  const { wardrobe, settings, removeClothing } = useStore();
  // null: closed, "new": adding, otherwise the id being edited.
  const [editing, setEditing] = useState<string | null>(null);
  const params = useSearchParams();
  const sort = params.get("sort");
  const group = params.get("group");
  const filters: Filters = {
    group: group && Object.hasOwn(GROUPS, group) ? (group as GroupName) : "",
    query: params.get("q") ?? "",
    category: params.get("category") ?? "",
    color: params.get("color") ?? "",
    sort: sort && Object.hasOwn(SORTS, sort) ? (sort as SortKey) : "newest",
    view: params.get("view") === "list" ? "list" : "grid",
  };

  function update(patch: Partial<Filters> & { item?: string; add?: string }) {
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
  // "?add=1" is how buttons on other pages open the form.
  const dialog = editing ?? (params.get("add") ? "new" : null);
  const closeForm = () => {
    setEditing(null);
    update({ add: "" });
  };
  const emptyGroup = filters.group && countGroup(wardrobe, filters.group) === 0 ? filters.group : undefined;

  return (
    <>
      {wardrobe.length > 0 && (
        <div className="mb-4 flex justify-end">
          <Button onClick={() => setEditing("new")}><Plus />Add clothing</Button>
        </div>
      )}
      <GroupTabs group={filters.group} onChange={(next) => update({ group: next, category: "" })} />
      {emptyGroup ? (
        <EmptyState icon={Shirt} title={`No ${emptyGroup.toLowerCase()} yet`} description={GROUP_TEXT[emptyGroup]}>
          <Button onClick={() => setEditing("new")}><Plus />Add clothing</Button>
        </EmptyState>
      ) : wardrobe.length === 0 ? (
        <EmptyState icon={Shirt} title="Your wardrobe starts here." description="Add the clothes and shoes you currently own to start organizing your personal collection.">
          <Button onClick={() => setEditing("new")}><Plus />Add Your First Item</Button>
        </EmptyState>
      ) : (
        <>
          <WardrobeToolbar filters={filters} onChange={update} />
          <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">{items.length} of {wardrobe.length} items</p>
          {items.length === 0 ? (
            <EmptyState icon={SearchX} title="No matching items" description="Try another word, or clear the filters to see everything.">
              <Button onClick={() => update({ group: "", query: "", category: "", color: "" })}>Clear filters</Button>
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
      <Dialog open={dialog !== null} onOpenChange={(open) => !open && closeForm()}>
        {dialog !== null && (
          <DialogContent title={editItem ? "Edit item" : "Add clothing"} description="Saved in this browser on this device.">
            <ClothingForm item={editItem} group={filters.group} onDone={closeForm} />
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
