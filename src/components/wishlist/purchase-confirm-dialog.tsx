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
import { CATEGORY_MAP, ITEM_CONDITIONS } from "@/lib/constants";
import type { CurrencyCode, ItemCondition, WishlistItem } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { purchaseConfirmationSchema } from "@/lib/validation";
import type { PurchaseInput } from "@/providers/porma-provider";

export function PurchaseConfirmDialog({
  item,
  currency,
  open,
  onOpenChange,
  onConfirm,
}: {
  item: WishlistItem | null;
  currency: CurrencyCode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (input: PurchaseInput) => Promise<void>;
}) {
  const [actualPrice, setActualPrice] = React.useState("");
  const [purchasedAt, setPurchasedAt] = React.useState("");
  const [size, setSize] = React.useState("");
  const [condition, setCondition] = React.useState<ItemCondition>("new");
  const [subcategory, setSubcategory] = React.useState("");
  const [storeName, setStoreName] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [addToWardrobe, setAddToWardrobe] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (!open || !item) return;
    setError(null);
    setActualPrice(item.estimatedPrice !== null ? String(item.estimatedPrice) : "");
    setPurchasedAt(new Date().toISOString().slice(0, 10));
    setSize("");
    setCondition("new");
    setSubcategory(
      item.subcategory || CATEGORY_MAP[item.category].subcategories[0]!,
    );
    setStoreName(item.storeName ?? "");
    setNotes("");
    setAddToWardrobe(true);
  }, [item, open]);

  if (!item) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!item) return;
    setError(null);

    const parsed = purchaseConfirmationSchema.safeParse({
      actualPrice,
      purchasedAt,
      size,
      condition,
      storeName,
      notes,
      addToWardrobe,
      subcategory,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please review the fields.");
      return;
    }

    setSaving(true);
    try {
      await onConfirm({
        wishlistItemId: item.id,
        ...parsed.data,
      });
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not record purchase.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent
        title="Confirm Purchase"
        description={`Log the actual purchase for "${item.name}" and optionally move it into My Wardrobe.`}
        maxWidth="max-w-lg"
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          {item.estimatedPrice !== null ? (
            <p className="rounded-sm border border-line bg-canvas px-3 py-2 text-xs text-ink-muted">
              Estimated wishlist price:{" "}
              <strong className="text-ink">
                {formatCurrency(item.estimatedPrice, currency)}
              </strong>
            </p>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="p-price">Actual Price ({currency}) *</Label>
              <Input
                id="p-price"
                type="number"
                min="0"
                step="0.01"
                required
                value={actualPrice}
                onChange={(e) => setActualPrice(e.target.value)}
                placeholder="0.00"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-date">Purchase Date *</Label>
              <Input
                id="p-date"
                type="date"
                required
                value={purchasedAt}
                onChange={(e) => setPurchasedAt(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-store">Store</Label>
              <Input
                id="p-store"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="Where you bought it"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-size">Size</Label>
              <Input
                id="p-size"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="Optional"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-sub">Subcategory</Label>
              <NativeSelect
                id="p-sub"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
              >
                {CATEGORY_MAP[item.category].subcategories.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-condition">Condition</Label>
              <NativeSelect
                id="p-condition"
                value={condition}
                onChange={(e) => setCondition(e.target.value as ItemCondition)}
              >
                {ITEM_CONDITIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </NativeSelect>
            </div>
          </div>

          <label className="flex items-center gap-2.5 rounded-sm border border-line bg-canvas px-3 py-2.5 text-sm text-ink">
            <input
              type="checkbox"
              checked={addToWardrobe}
              onChange={(e) => setAddToWardrobe(e.target.checked)}
              className="h-4 w-4 accent-navy"
            />
            <span>Also add this item to My Wardrobe</span>
          </label>

          <div className="space-y-1.5">
            <Label htmlFor="p-notes">Notes</Label>
            <Textarea
              id="p-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Receipt notes, discount used, or fit feedback..."
            />
          </div>

          {error ? (
            <p className="rounded-sm border border-[#e4c4be] bg-[#faeeec] px-3 py-2 text-xs text-rust">
              {error}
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
              {saving ? "Recording..." : "Record Purchase"}
            </Button>
          </div>
        </form>
      </ModalContent>
    </Modal>
  );
}
