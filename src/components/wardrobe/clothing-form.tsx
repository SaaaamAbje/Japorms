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
import { GROUPS, type GroupName } from "@/lib/wardrobe";
import { CATEGORIES, COLORS, type Category, type ColorName, type WardrobeItem } from "@/types";

interface Errors { name?: string; category?: string; color?: string; price?: string; date?: string; photo?: string }

export function ClothingForm({ item, group, onDone }: { item?: WardrobeItem; group: GroupName | ""; onDone: () => void }) {
  // A group with a single category can only mean that category.
  const only = group && GROUPS[group].length === 1 ? GROUPS[group][0] : "";
  const { saveClothing } = useStore();
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState("");
  const saving = useRef(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving.current) return;
    const form = e.currentTarget;
    const another = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "another";
    const data = new FormData(form);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const name = text("name");
    const price = Number(text("price") || 0);
    const photo = data.get("photo");
    const file = photo instanceof File && photo.size > 0 ? photo : undefined;

    const found: Errors = {};
    const purchasedAt = text("purchasedAt");
    if (!name) found.name = "Enter a name.";
    if (!text("category")) found.category = "Choose a category.";
    if (!text("color")) found.color = "Choose a color.";
    if (purchasedAt > todayIso()) found.date = "The date cannot be in the future.";
    if (!Number.isFinite(price) || price < 0) found.price = "Enter zero or more.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    saving.current = true;
    setBusy(true);
    try {
      let imageUrl = item?.imageUrl;
      if (file) {
        try {
          imageUrl = await resizePhoto(file);
        } catch {
          setErrors({ photo: "That photo could not be read. Use a JPG, PNG or WebP (not HEIC)." });
          return;
        }
      }
      const ok = await saveClothing({
        id: item?.id,
        name,
        brand: text("brand"),
        category: text("category") as Category,
        color: text("color") as ColorName,
        size: text("size"),
        price,
        purchasedAt: purchasedAt || undefined,
        notes: text("notes") || undefined,
        addedAt: item?.addedAt ?? todayIso(),
        imageUrl,
      });
      if (!ok) {
        setErrors({ photo: "Could not save. Your browser storage may be full or blocked." });
        return;
      }
      if (!another) return onDone();
      // Keep category selected, which helps when adding several similar pieces.
      const category = text("category");
      form.reset();
      (form.elements.namedItem("category") as HTMLSelectElement).value = category;
      setAdded(name);
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <Field label={item?.imageUrl ? "Replace photo (optional)" : "Photo (optional)"} error={errors.photo} className="sm:col-span-2">
        <input name="photo" type="file" accept="image/*" className={fileInputClass} />
      </Field>
      <Field label="Name" error={errors.name} className="sm:col-span-2"><Input name="name" defaultValue={item?.name} aria-invalid={!!errors.name} maxLength={80} /></Field>
      <Field label="Category" error={errors.category}><NativeSelect name="category" defaultValue={item?.category ?? only}><option value="" disabled>Choose…</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</NativeSelect></Field>
      <Field label="Color" error={errors.color}><NativeSelect name="color" defaultValue={item?.color ?? ""}><option value="" disabled>Choose…</option>{Object.keys(COLORS).map((c) => <option key={c}>{c}</option>)}</NativeSelect></Field>
      <Field label="Brand (optional)"><Input name="brand" defaultValue={item?.brand} maxLength={60} /></Field>
      <Field label="Size (optional)"><Input name="size" defaultValue={item?.size} maxLength={20} /></Field>
      <Field label="Purchase price in ₱ (optional)" error={errors.price}><Input name="price" type="number" inputMode="decimal" min="0" step="0.01" defaultValue={item?.price || ""} /></Field>
      <Field label="Purchase date (optional)" error={errors.date}><Input name="purchasedAt" type="date" max={todayIso()} defaultValue={item?.purchasedAt} /></Field>
      <Field label="Notes (optional)" className="sm:col-span-2"><Input name="notes" defaultValue={item?.notes} maxLength={200} /></Field>
      <p role="status" className="text-sm text-muted-foreground sm:col-span-2">{added && `Added ${added}. Enter the next one.`}</p>
      <div className="flex flex-wrap justify-end gap-2 sm:col-span-2">
        <DialogClose asChild><Button type="button" variant="outline">{added ? "Done" : "Cancel"}</Button></DialogClose>
        {!item && <Button type="submit" variant="outline" value="another" disabled={busy}>Save and add another</Button>}
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save"}</Button>
      </div>
    </form>
  );
}
