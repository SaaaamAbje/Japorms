"use client";

import * as React from "react";
import { ImagePlus, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { validateImageFile } from "@/lib/validation";
import { compressImageToDataUrl } from "@/lib/utils";

export function ImageUploader({
  value,
  onChange,
  label = "Item Photograph",
  helperText = "JPEG, PNG, WebP, or HEIC up to 8 MB.",
}: {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  label?: string;
  helperText?: string;
}) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);

  async function handleFileSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploadError(null);
    const check = validateImageFile(file);
    if (!check.valid) {
      setUploadError(check.error);
      return;
    }

    setBusy(true);
    try {
      const compressed = await compressImageToDataUrl(file, 1200, 0.82);
      onChange(compressed.dataUrl);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Could not process the selected image.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
        {label}
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        onChange={(e) => void handleFileSelect(e)}
        className="hidden"
      />

      {value ? (
        <div className="flex flex-col gap-3 rounded-sm border border-line bg-canvas p-3 sm:flex-row sm:items-center">
          <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-sm border border-line bg-sand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt="Selected item preview"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {busy ? "Processing..." : "Replace photo"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => onChange(null)}
            >
              <Trash2 className="h-3.5 w-3.5 text-rust" />
              <span className="text-rust">Remove</span>
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="flex w-full flex-col items-center justify-center rounded-sm border border-dashed border-[#cfc6b8] bg-canvas px-4 py-8 text-center transition-colors hover:border-navy hover:bg-sand/50 disabled:opacity-50"
        >
          <ImagePlus className="mb-2 h-5 w-5 text-ink-muted" strokeWidth={1.6} />
          <span className="text-sm font-medium text-ink">
            {busy ? "Processing image..." : "Upload a photograph"}
          </span>
          <span className="mt-1 text-xs text-ink-subtle">{helperText}</span>
        </button>
      )}

      {uploadError ? (
        <p className="text-xs text-rust" role="alert">
          {uploadError}
        </p>
      ) : null}
    </div>
  );
}
