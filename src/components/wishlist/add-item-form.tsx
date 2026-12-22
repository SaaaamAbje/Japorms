"use client";

import { useRef, useState } from "react";
import { Field, fileInputClass } from "@/components/shared/form-field";
import { useStore } from "@/components/store-provider";
import { Button } from "@/components/ui/button";
import { DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { todayIso } from "@/lib/format";
import { resizePhoto } from "@/lib/image";
import { CATEGORIES, COLORS, PRIORITIES, STATUSES, type Category, type ColorName, type Priority, type PurchaseStatus } from "@/types";

export function AddItemForm({ onDone }: { onDone: () => void }) {
  const { addWish } = useStore();
  const [errors, setErrors] = useState<{ name?: string; price?: string; photo?: string }>({});

  const saving = useRef(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const name = text("name");
    const price = Number(text("price"));
    const photo = data.get("photo");
    const file = photo instanceof File && photo.size > 0 ? photo : undefined;

    const found: typeof errors = {};
    if (!name) found.name = "Enter a product name.";
    if (!text("price") || !Number.isFinite(price) || price <= 0) found.price = "Enter a price above zero.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    if (saving.current) return;
    saving.current = true;
    let imageUrl: string | undefined;
    try {
      imageUrl = file ? await resizePhoto(file) : undefined;
    } catch {
      saving.current = false;
      setErrors({ photo: "That photo could not be read. Use a JPG, PNG or WebP (not HEIC)." });
      return;
    }

    const ok = await addWish({
      name,
      brand: text("brand") || "Unbranded",
      category: text("category") as Category,
      color: text("color") as ColorName,
      price,
      priority: text("priority") as Priority,
      status: text("status") as PurchaseStatus,
      addedAt: todayIso(),
      imageUrl,
    });
    saving.current = false;
    if (ok) onDone();
    else setErrors({ photo: "Could not save. Your browser storage may be full or blocked." });
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <Field label="Product name" error={errors.name} className="sm:col-span-2"><Input name="name" aria-invalid={!!errors.name} maxLength={80} /></Field>
      <Field label="Brand (optional)"><Input name="brand" maxLength={60} /></Field>
      <Field label="Estimated price (₱)" error={errors.price}><Input name="price" type="number" inputMode="decimal" min="1" step="any" aria-invalid={!!errors.price} /></Field>
      <Field label="Category"><NativeSelect name="category">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</NativeSelect></Field>
      <Field label="Color"><NativeSelect name="color">{Object.keys(COLORS).map((c) => <option key={c}>{c}</option>)}</NativeSelect></Field>
      <Field label="Priority"><NativeSelect name="priority" defaultValue="Medium">{PRIORITIES.map((p) => <option key={p}>{p}</option>)}</NativeSelect></Field>
      <Field label="Purchase status"><NativeSelect name="status">{STATUSES.map((s) => <option key={s}>{s}</option>)}</NativeSelect></Field>
      <Field label="Product image (optional)" error={errors.photo} className="sm:col-span-2">
        <input name="photo" type="file" accept="image/*" className={fileInputClass} />
      </Field>
      <p className="text-xs text-muted-foreground sm:col-span-2">Saved in this browser on this device.</p>
      <div className="flex justify-end gap-2 sm:col-span-2">
        <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
        <Button type="submit">Add item</Button>
      </div>
    </form>
  );
}
