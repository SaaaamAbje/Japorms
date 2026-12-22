"use client";

import * as React from "react";
import {
  Grid2x2,
  List,
  Pencil,
  Plus,
  Search,
  Shirt,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/form-controls";
import { Badge, Panel } from "@/components/ui/primitives";
import {
  DragScrollRail,
  MagneticWrap,
  SwipeActionCard,
  TiltCard,
} from "@/components/ui/gestures";
import {
  ColorDot,
  ConfirmDialog,
  EmptyState,
  PageHeader,
} from "@/components/common/shared";
import { WardrobeDetailDialog } from "@/components/wardrobe/wardrobe-detail-dialog";
import { WardrobeFormDialog } from "@/components/wardrobe/wardrobe-form-dialog";
import { CONDITION_TONE } from "@/lib/category-theme";
import {
  CATEGORIES,
  CATEGORY_MAP,
  CONDITION_LABEL_MAP,
  ITEM_CONDITIONS,
} from "@/lib/constants";
import type { CategoryKey, ItemCondition, WardrobeItem } from "@/lib/types";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { usePorma } from "@/providers/porma-provider";

type SortKey = "newest" | "oldest" | "name_asc" | "price_desc" | "price_asc";

export default function WardrobePage() {
  const {
    hydrated,
    profile,
    wardrobeItems,
    globalSearch,
    addWardrobeItem,
    updateWardrobeItem,
    deleteWardrobeItem,
  } = usePorma();

  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid");
  const [search, setSearch] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState<CategoryKey | "all">("all");
  const [colorFilter, setColorFilter] = React.useState("all");
  const [brandFilter, setBrandFilter] = React.useState("all");
  const [conditionFilter, setConditionFilter] = React.useState<ItemCondition | "all">("all");
  const [sortBy, setSortBy] = React.useState<SortKey>("newest");

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<WardrobeItem | null>(null);
  const [viewingItem, setViewingItem] = React.useState<WardrobeItem | null>(null);
  const [deletingItem, setDeletingItem] = React.useState<WardrobeItem | null>(null);

  const effectiveSearch = (search || globalSearch).trim().toLowerCase();

  const availableColors = React.useMemo(
    () =>
      Array.from(
        new Set(wardrobeItems.map((i) => i.primaryColor).filter(Boolean)),
      ).sort(),
    [wardrobeItems],
  );

  const availableBrands = React.useMemo(
    () =>
      Array.from(
        new Set(
          wardrobeItems
            .map((i) => i.brand?.trim() ?? "")
            .filter((b) => b.length > 0),
        ),
      ).sort(),
    [wardrobeItems],
  );

  const filteredItems = React.useMemo(() => {
    const filtered = wardrobeItems.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) return false;
      if (colorFilter !== "all" && item.primaryColor !== colorFilter) return false;
      if (brandFilter !== "all" && (item.brand ?? "") !== brandFilter) return false;
      if (conditionFilter !== "all" && item.condition !== conditionFilter) return false;

      if (effectiveSearch) {
        const haystack = [
          item.name,
          CATEGORY_MAP[item.category].label,
          item.subcategory,
          item.brand ?? "",
          item.primaryColor,
          item.secondaryColor ?? "",
          item.size ?? "",
          item.notes ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(effectiveSearch)) return false;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return a.createdAt.localeCompare(b.createdAt);
        case "name_asc":
          return a.name.localeCompare(b.name);
        case "price_desc":
          return (b.purchasePrice ?? -1) - (a.purchasePrice ?? -1);
        case "price_asc":
          return (
            (a.purchasePrice ?? Number.MAX_SAFE_INTEGER) -
            (b.purchasePrice ?? Number.MAX_SAFE_INTEGER)
          );
        case "newest":
        default:
          return b.createdAt.localeCompare(a.createdAt);
      }
    });
  }, [
    brandFilter,
    categoryFilter,
    colorFilter,
    conditionFilter,
    effectiveSearch,
    sortBy,
    wardrobeItems,
  ]);

  const hasActiveFilters =
    categoryFilter !== "all" ||
    colorFilter !== "all" ||
    brandFilter !== "all" ||
    conditionFilter !== "all" ||
    search.trim().length > 0;

  function clearFilters() {
    setSearch("");
    setCategoryFilter("all");
    setColorFilter("all");
    setBrandFilter("all");
    setConditionFilter("all");
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Inventory"
        title="My Wardrobe"
        description={`${hydrated ? wardrobeItems.length : 0} registered ${
          wardrobeItems.length === 1 ? "item" : "items"
        }. Swipe cards right to edit or left to delete.`}
        actions={
          <MagneticWrap>
            <Button
              onClick={() => {
                setEditingItem(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" strokeWidth={1.6} />
              Add Item
            </Button>
          </MagneticWrap>
        }
      />

      {/* Drag-Scroll Category Rail */}
      <DragScrollRail>
        <button
          type="button"
          onClick={() => setCategoryFilter("all")}
          className={cn(
            "shrink-0 min-h-[38px] rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors active:scale-95",
            categoryFilter === "all"
              ? "border-olive bg-olive text-white"
              : "border-line bg-surface text-ink-muted hover:bg-sand hover:text-ink",
          )}
        >
          All ({hydrated ? wardrobeItems.length : 0})
        </button>
        {CATEGORIES.map((cat) => {
          const count = hydrated
            ? wardrobeItems.filter((i) => i.category === cat.key).length
            : 0;
          const active = categoryFilter === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => setCategoryFilter(cat.key)}
              className={cn(
                "shrink-0 min-h-[38px] rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors active:scale-95",
                active
                  ? "border-olive bg-olive text-white"
                  : "border-line bg-surface text-ink-muted hover:bg-sand hover:text-ink",
              )}
            >
              {cat.label} ({count})
            </button>
          );
        })}
      </DragScrollRail>

      {/* Filters, Sort & View Controls */}
      <Panel className="p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              strokeWidth={1.6}
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by name, brand, notes..."
              className="pl-9"
            />
          </div>

          <NativeSelect
            aria-label="Filter by color"
            value={colorFilter}
            onChange={(e) => setColorFilter(e.target.value)}
          >
            <option value="all">All colors</option>
            {availableColors.map((color) => (
              <option key={color} value={color}>
                {color}
              </option>
            ))}
          </NativeSelect>

          <NativeSelect
            aria-label="Filter by brand"
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
          >
            <option value="all">All brands</option>
            {availableBrands.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </NativeSelect>

          <NativeSelect
            aria-label="Filter by condition"
            value={conditionFilter}
            onChange={(e) =>
              setConditionFilter(e.target.value as ItemCondition | "all")
            }
          >
            <option value="all">All conditions</option>
            {ITEM_CONDITIONS.map((cond) => (
              <option key={cond.value} value={cond.value}>
                {cond.label}
              </option>
            ))}
          </NativeSelect>

          <div className="flex items-center gap-2">
            <NativeSelect
              aria-label="Sort items"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="flex-1"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name_asc">Name A–Z</option>
              <option value="price_desc">Price high–low</option>
              <option value="price_asc">Price low–high</option>
            </NativeSelect>

            <div className="flex shrink-0 rounded-lg border border-line bg-canvas p-0.5">
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setViewMode("grid")}
                className={cn(
                  "rounded-md p-1.5 transition-colors",
                  viewMode === "grid"
                    ? "bg-surface text-ink shadow-xs"
                    : "text-ink-muted hover:text-ink",
                )}
              >
                <Grid2x2 className="h-3.5 w-3.5" strokeWidth={1.6} />
              </button>
              <button
                type="button"
                aria-label="List view"
                onClick={() => setViewMode("list")}
                className={cn(
                  "rounded-md p-1.5 transition-colors",
                  viewMode === "list"
                    ? "bg-surface text-ink shadow-xs"
                    : "text-ink-muted hover:text-ink",
                )}
              >
                <List className="h-3.5 w-3.5" strokeWidth={1.6} />
              </button>
            </div>
          </div>
        </div>

        {hasActiveFilters ? (
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs text-ink-muted">
            <span>
              Showing {filteredItems.length} of {wardrobeItems.length} items
            </span>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 font-medium text-olive hover:underline"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.6} />
              Clear filters
            </button>
          </div>
        ) : null}
      </Panel>

      {/* Photo-Focused Inventory Display */}
      {!hydrated || wardrobeItems.length === 0 ? (
        <EmptyState
          icon={Shirt}
          title="No wardrobe items yet"
          description="Start building your digital closet by adding clothing, shoes, or accessories you already own."
          primaryAction={
            <Button
              onClick={() => {
                setEditingItem(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" strokeWidth={1.6} />
              Add Your First Item
            </Button>
          }
        />
      ) : filteredItems.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching items"
          description="Adjust your search query or filters to see more of your registered wardrobe."
          primaryAction={
            <Button variant="outline" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item) => (
            <TiltCard key={item.id} maxTilt={3} glare>
              <SwipeActionCard
                rightLabel="Edit"
                rightIcon={<Pencil className="h-4 w-4" strokeWidth={1.6} />}
                rightColor="bg-olive text-white"
                leftLabel="Delete"
                leftIcon={<Trash2 className="h-4 w-4" strokeWidth={1.6} />}
                leftColor="bg-rust text-white"
                onSwipeRight={() => {
                  setEditingItem(item);
                  setFormOpen(true);
                }}
                onSwipeLeft={() => setDeletingItem(item)}
              >
                <article className="group flex flex-col bg-surface">
                  <button
                    type="button"
                    onClick={() => setViewingItem(item)}
                    className="relative aspect-[3/4] w-full overflow-hidden bg-sand text-left"
                  >
                    {item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center text-ink-muted">
                        <Shirt className="h-10 w-10" strokeWidth={1.4} />
                        <span className="mt-2 text-xs">{item.subcategory}</span>
                      </div>
                    )}
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div className="space-y-1.5">
                      <button
                        type="button"
                        onClick={() => setViewingItem(item)}
                        className="block w-full truncate text-left text-sm font-semibold text-ink hover:text-olive"
                      >
                        {item.name}
                      </button>
                      <p className="text-xs text-ink-muted">
                        {CATEGORY_MAP[item.category].label} · {item.subcategory}
                        {item.brand ? ` · ${item.brand}` : ""}
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <ColorDot color={item.primaryColor} size="xs" showLabel />
                        <Badge tone={CONDITION_TONE[item.condition]}>
                          {CONDITION_LABEL_MAP[item.condition]}
                        </Badge>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                      <span className="text-xs font-medium text-ink tabular-nums">
                        {item.purchasePrice !== null
                          ? formatCurrency(item.purchasePrice, profile.currency)
                          : "—"}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Edit ${item.name}`}
                          onClick={() => {
                            setEditingItem(item);
                            setFormOpen(true);
                          }}
                          className="rounded-md p-1.5 text-ink-muted hover:bg-canvas hover:text-ink"
                        >
                          <Pencil className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${item.name}`}
                          onClick={() => setDeletingItem(item)}
                          className="rounded-md p-1.5 text-ink-muted hover:bg-coral-soft hover:text-rust"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              </SwipeActionCard>
            </TiltCard>
          ))}
        </div>
      ) : (
        <Panel className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-canvas text-[11px] font-medium uppercase tracking-wide text-ink-muted">
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Brand</th>
                <th className="px-4 py-3">Color</th>
                <th className="px-4 py-3">Condition</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Added</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-canvas/70">
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setViewingItem(item)}
                      className="flex items-center gap-3 text-left"
                    >
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md border border-line bg-sand">
                        {item.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-ink-muted">
                            <Shirt className="h-4 w-4" strokeWidth={1.6} />
                          </div>
                        )}
                      </div>
                      <span className="font-medium text-ink hover:text-olive">
                        {item.name}
                      </span>
                    </button>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-muted">
                    {CATEGORY_MAP[item.category].label} · {item.subcategory}
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-muted">
                    {item.brand || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <ColorDot color={item.primaryColor} size="xs" showLabel />
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={CONDITION_TONE[item.condition]}>
                      {CONDITION_LABEL_MAP[item.condition]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink tabular-nums">
                    {item.purchasePrice !== null
                      ? formatCurrency(item.purchasePrice, profile.currency)
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-muted">
                    {formatDate(item.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Edit ${item.name}`}
                        onClick={() => {
                          setEditingItem(item);
                          setFormOpen(true);
                        }}
                        className="rounded-md p-1.5 text-ink-muted hover:bg-canvas hover:text-ink"
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${item.name}`}
                        onClick={() => setDeletingItem(item)}
                        className="rounded-md p-1.5 text-ink-muted hover:bg-coral-soft hover:text-rust"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}

      <WardrobeFormDialog
        open={formOpen}
        onOpenChange={(next) => {
          setFormOpen(next);
          if (!next) setEditingItem(null);
        }}
        initialItem={editingItem}
        currency={profile.currency}
        onSave={async (input) => {
          if (editingItem) {
            await updateWardrobeItem(editingItem.id, input);
          } else {
            await addWardrobeItem(input);
          }
        }}
      />

      <WardrobeDetailDialog
        item={viewingItem}
        currency={profile.currency}
        open={Boolean(viewingItem)}
        onOpenChange={(next) => {
          if (!next) setViewingItem(null);
        }}
        onEdit={(item) => {
          setEditingItem(item);
          setFormOpen(true);
        }}
        onDelete={(item) => setDeletingItem(item)}
      />

      <ConfirmDialog
        open={Boolean(deletingItem)}
        onOpenChange={(next) => {
          if (!next) setDeletingItem(null);
        }}
        title="Delete wardrobe item?"
        description={
          deletingItem
            ? `Remove "${deletingItem.name}" permanently from your wardrobe?`
            : ""
        }
        onConfirm={async () => {
          if (deletingItem) {
            await deleteWardrobeItem(deletingItem.id);
          }
        }}
      />
    </div>
  );
}
