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
import { CATEGORIES, COLORS, type Category, type ColorName, type WardrobeItem } from "@/types";

interface Errors { name?: string; price?: string; photo?: string }

export function ClothingForm({ item, onDone }: { item?: WardrobeItem; onDone: () => void }) {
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
    if (!name) found.name = "Enter a name.";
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
      <Field label="Category"><NativeSelect name="category" defaultValue={item?.category}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</NativeSelect></Field>
      <Field label="Color"><NativeSelect name="color" defaultValue={item?.color}>{Object.keys(COLORS).map((c) => <option key={c}>{c}</option>)}</NativeSelect></Field>
      <Field label="Brand (optional)"><Input name="brand" defaultValue={item?.brand} maxLength={60} /></Field>
      <Field label="Size (optional)"><Input name="size" defaultValue={item?.size} maxLength={20} /></Field>
      <Field label="Price or value in ₱ (optional)" error={errors.price} className="sm:col-span-2"><Input name="price" type="number" inputMode="decimal" min="0" step="any" defaultValue={item?.price || ""} /></Field>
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
