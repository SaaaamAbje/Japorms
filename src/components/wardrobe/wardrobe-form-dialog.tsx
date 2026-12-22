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
  ITEM_CONDITIONS,
} from "@/lib/constants";
import type { CategoryKey, ItemCondition, WardrobeItem } from "@/lib/types";
import { wardrobeItemInputSchema } from "@/lib/validation";
import type { NewWardrobeInput } from "@/providers/porma-provider";

export function WardrobeFormDialog({
  open,
  onOpenChange,
  initialItem,
  currency,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialItem?: WardrobeItem | null;
  currency: string;
  onSave: (input: NewWardrobeInput) => Promise<void>;
}) {
  const [name, setName] = React.useState("");
  const [category, setCategory] = React.useState<CategoryKey>("shoes");
  const [subcategory, setSubcategory] = React.useState<string>(
    CATEGORY_MAP.shoes.subcategories[0]!,
  );
  const [brand, setBrand] = React.useState("");
  const [primaryColor, setPrimaryColor] = React.useState("Black");
  const [secondaryColor, setSecondaryColor] = React.useState("");
  const [size, setSize] = React.useState("");
  const [purchasePrice, setPurchasePrice] = React.useState("");
  const [purchaseDate, setPurchaseDate] = React.useState("");
  const [condition, setCondition] = React.useState<ItemCondition>("good");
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
      setSubcategory(initialItem.subcategory);
      setBrand(initialItem.brand ?? "");
      setPrimaryColor(initialItem.primaryColor);
      setSecondaryColor(initialItem.secondaryColor ?? "");
      setSize(initialItem.size ?? "");
      setPurchasePrice(
        initialItem.purchasePrice !== null ? String(initialItem.purchasePrice) : "",
      );
      setPurchaseDate(initialItem.purchaseDate ?? "");
      setCondition(initialItem.condition);
      setImageUrl(initialItem.imageUrl);
      setNotes(initialItem.notes ?? "");
    } else {
      setName("");
      setCategory("shoes");
      setSubcategory(CATEGORY_MAP.shoes.subcategories[0]!);
      setBrand("");
      setPrimaryColor("Black");
      setSecondaryColor("");
      setSize("");
      setPurchasePrice("");
      setPurchaseDate("");
      setCondition("good");
      setImageUrl(null);
      setNotes("");
    }
  }, [initialItem, open]);

  function handleCategoryChange(nextCategory: CategoryKey) {
    setCategory(nextCategory);
    const allowed = CATEGORY_MAP[nextCategory].subcategories;
    if (!allowed.includes(subcategory)) {
      setSubcategory(allowed[0]!);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const parsed = wardrobeItemInputSchema.safeParse({
      name,
      category,
      subcategory,
      brand,
      primaryColor,
      secondaryColor,
      size,
      purchasePrice: purchasePrice === "" ? null : purchasePrice,
      purchaseDate: purchaseDate === "" ? null : purchaseDate,
      condition,
      imageUrl,
      imagePath: initialItem && imageUrl === initialItem.imageUrl ? initialItem.imagePath : null,
      notes,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Please check the form fields.");
      return;
    }

    setSaving(true);
    try {
      await onSave(parsed.data);
      onOpenChange(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Could not save this wardrobe item.",
      );
    } finally {
      setSaving(false);
    }
  }

  const subcategories = CATEGORY_MAP[category].subcategories;

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent
        title={initialItem ? "Edit Wardrobe Item" : "Add Wardrobe Item"}
        description="Log clothing, footwear, or accessories that you currently own."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
          <ImageUploader
            value={imageUrl}
            onChange={setImageUrl}
            label="Photograph"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="w-name">Item Name *</Label>
              <Input
                id="w-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Leather Low-Top Sneakers"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="w-category">Category *</Label>
              <NativeSelect
                id="w-category"
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as CategoryKey)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.key} value={cat.key}>
                    {cat.label}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="w-subcategory">Subcategory *</Label>
              <NativeSelect
                id="w-subcategory"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
              >
                {subcategories.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="w-brand">Brand</Label>
              <Input
                id="w-brand"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Optional"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="w-size">Size</Label>
              <Input
                id="w-size"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="e.g., M, US 9.5, 32"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="w-primary-color">Primary Color *</Label>
              <NativeSelect
                id="w-primary-color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
              >
                {COLOR_PALETTE.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="w-secondary-color">Secondary Color</Label>
              <NativeSelect
                id="w-secondary-color"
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
              <Label htmlFor="w-price">Purchase Price ({currency})</Label>
              <Input
                id="w-price"
                type="number"
                min="0"
                step="0.01"
                value={purchasePrice}
                onChange={(e) => setPurchasePrice(e.target.value)}
                placeholder="0.00"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="w-date">Purchase Date</Label>
              <Input
                id="w-date"
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="w-condition">Condition *</Label>
              <NativeSelect
                id="w-condition"
                value={condition}
                onChange={(e) => setCondition(e.target.value as ItemCondition)}
              >
                {ITEM_CONDITIONS.map((cond) => (
                  <option key={cond.value} value={cond.value}>
                    {cond.label} — {cond.description}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="w-notes">Notes</Label>
              <Textarea
                id="w-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Fit notes, fabric, styling occasions, or care reminders..."
              />
            </div>
          </div>

          {formError ? (
            <p className="rounded-sm border border-[#e4c4be] bg-[#faeeec] px-3 py-2 text-xs text-rust" role="alert">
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
                  : "Add to Wardrobe"}
            </Button>
          </div>
        </form>
      </ModalContent>
    </Modal>
  );
}
