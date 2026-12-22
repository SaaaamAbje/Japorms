"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Input,
  NativeSelect,
  Textarea,
} from "@/components/ui/form-controls";
import { Label } from "@/components/ui/primitives";
import { Modal, ModalContent } from "@/components/ui/modal";
import { ImageUploader } from "@/components/wardrobe/image-uploader";
import {
  CATEGORIES,
  CATEGORY_MAP,
  COLOR_PALETTE,
  WISHLIST_PRIORITIES,
  WISHLIST_STATUSES,
} from "@/lib/constants";
import type {
  CategoryKey,
  WishlistItem,
  WishlistPriority,
  WishlistStatus,
} from "@/lib/types";
import { wishlistItemInputSchema } from "@/lib/validation";
import type { NewWishlistInput } from "@/providers/porma-provider";

export function WishlistFormDialog({
  open,
  onOpenChange,
  initialItem,
  initialImageUrl,
  currency,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialItem?: WishlistItem | null;
  initialImageUrl?: string | null;
  currency: string;
  onSave: (input: NewWishlistInput) => Promise<void>;
}) {
  const [name, setName] = React.useState("");
  const [category, setCategory] = React.useState<CategoryKey>("shoes");
  const [subcategory, setSubcategory] = React.useState<string>("");
  const [brand, setBrand] = React.useState("");
  const [color, setColor] = React.useState("Black");
  const [secondaryColor, setSecondaryColor] = React.useState("");
  const [estimatedPrice, setEstimatedPrice] = React.useState("");
  const [storeName, setStoreName] = React.useState("");
  const [productUrl, setProductUrl] = React.useState("");
  const [priority, setPriority] = React.useState<WishlistPriority>("medium");
  const [status, setStatus] = React.useState<WishlistStatus>("considering");
  const [imageUrl, setImageUrl] = React.useState<string | null>(null);
  const [notes, setNotes] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    setFormError(null);

    if (initialItem) {
      setName(initialItem.name);
      setCategory(initialItem.category);
      setSubcategory(initialItem.subcategory ?? "");
      setBrand(initialItem.brand ?? "");
      setColor(initialItem.color);
      setSecondaryColor(initialItem.secondaryColor ?? "");
      setEstimatedPrice(
        initialItem.estimatedPrice !== null ? String(initialItem.estimatedPrice) : "",
      );
      setStoreName(initialItem.storeName ?? "");
      setProductUrl(initialItem.productUrl ?? "");
      setPriority(initialItem.priority);
      setStatus(initialItem.status);
      setImageUrl(initialItem.imageUrl);
      setNotes(initialItem.notes ?? "");
    } else {
      setName("");
      setCategory("shoes");
      setSubcategory("");
      setBrand("");
      setColor("Black");
      setSecondaryColor("");
      setEstimatedPrice("");
      setStoreName("");
      setProductUrl("");
      setPriority("medium");
      setStatus("considering");
      setImageUrl(initialImageUrl ?? null);
      setNotes("");
    }
  }, [initialImageUrl, initialItem, open]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const parsed = wishlistItemInputSchema.safeParse({
      name,
      category,
      subcategory: subcategory || null,
      brand,
      color,
      secondaryColor,
      estimatedPrice: estimatedPrice === "" ? null : estimatedPrice,
      storeName,
      productUrl: productUrl || null,
      priority,
      status,
      imageUrl,
      imagePath:
        initialItem && imageUrl === initialItem.imageUrl ? initialItem.imagePath : null,
      notes,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Please review the fields.");
      return;
    }

    setSaving(true);
    try {
      await onSave(parsed.data);
      onOpenChange(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Could not save wishlist item.",
      );
    } finally {
      setSaving(false);
    }
  }

  const subcategories = CATEGORY_MAP[category].subcategories;

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent
        title={initialItem ? "Edit Wishlist Item" : "Add to To Buy"}
        description="Save a product you are considering. Items never enter your owned wardrobe until you mark them purchased."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
          <ImageUploader
            value={imageUrl}
            onChange={setImageUrl}
            label="Product Photograph"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="wl-name">Item Name *</Label>
              <Input
                id="wl-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Navy Canvas Sneakers"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="wl-category">Category *</Label>
              <NativeSelect
                id="wl-category"
                value={category}
                onChange={(e) => {
                  const next = e.target.value as CategoryKey;
                  setCategory(next);
                  setSubcategory("");
                }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="wl-subcategory">Subcategory</Label>
              <NativeSelect
                id="wl-subcategory"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
              >
                <option value="">Unspecified</option>
                {subcategories.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="wl-brand">Brand</Label>
              <Input
                id="wl-brand"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Optional — only if known"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="wl-price">Estimated Price ({currency})</Label>
              <Input
                id="wl-price"
                type="number"
                min="0"
                step="0.01"
                value={estimatedPrice}
                onChange={(e) => setEstimatedPrice(e.target.value)}
                placeholder="Optional"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="wl-color">Color *</Label>
              <NativeSelect
                id="wl-color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
              >
                {COLOR_PALETTE.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="wl-secondary">Secondary Color</Label>
              <NativeSelect
                id="wl-secondary"
                value={secondaryColor}
                onChange={(e) => setSecondaryColor(e.target.value)}
              >
                <option value="">None</option>
                {COLOR_PALETTE.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="wl-store">Store Name</Label>
              <Input
                id="wl-store"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="e.g., SM Department Store, Online"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="wl-url">Product URL</Label>
              <Input
                id="wl-url"
                type="url"
                value={productUrl}
                onChange={(e) => setProductUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="wl-priority">Priority</Label>
              <NativeSelect
                id="wl-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as WishlistPriority)}
              >
                {WISHLIST_PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="wl-status">Status</Label>
              <NativeSelect
                id="wl-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as WishlistStatus)}
              >
                {WISHLIST_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="wl-notes">Notes</Label>
              <Textarea
                id="wl-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Why you want it, sizing impressions, or store details..."
              />
            </div>
          </div>

          {formError ? (
            <p className="rounded-sm border border-[#e4c4be] bg-[#faeeec] px-3 py-2 text-xs text-rust">
              {formError}
            </p>
          ) : null}

          <div className="flex justify-end gap-2.5 border-t border-line pt-4">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : initialItem
                  ? "Save Changes"
                  : "Save to To Buy"}
            </Button>
          </div>
        </form>
      </ModalContent>
    </Modal>
  );
}
