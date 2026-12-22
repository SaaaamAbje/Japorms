import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  COLOR_HEX_MAP,
  CURRENCIES,
  DEFAULT_CURRENCY,
} from "./constants";
import type { CurrencyCode } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(
  amount: number | null | undefined,
  currency: CurrencyCode = DEFAULT_CURRENCY,
): string {
  const safeAmount = typeof amount === "number" && Number.isFinite(amount) ? amount : 0;
  const currencyMeta = CURRENCIES.find((c) => c.code === currency) ?? CURRENCIES[0]!;
  try {
    return new Intl.NumberFormat(currencyMeta.locale, {
      style: "currency",
      currency: currencyMeta.code,
      minimumFractionDigits: currencyMeta.code === "JPY" ? 0 : 2,
      maximumFractionDigits: currencyMeta.code === "JPY" ? 0 : 2,
    }).format(safeAmount);
  } catch {
    return `${currencyMeta.symbol}${safeAmount.toFixed(2)}`;
  }
}

export function formatDate(isoString: string | null | undefined): string {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function formatMonthYear(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
  }).format(date);
}

export function isValidHttpUrl(value: string | null | undefined): boolean {
  if (!value || !value.trim()) return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function getColorHex(colorName: string | null | undefined): string {
  if (!colorName) return "#D8D1C6";
  const key = colorName.trim().toLowerCase();
  return COLOR_HEX_MAP[key] ?? "#B5AEA3";
}

export function createUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // Fallback RFC4122-like v4 generator for older environments
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const rand = (Math.random() * 16) | 0;
    const value = char === "x" ? rand : (rand & 0x3) | 0x8;
    return value.toString(16);
  });
}

export function getCurrentMonthKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function isDateInMonth(isoString: string, monthKey: string): boolean {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return false;
  return getCurrentMonthKey(date) === monthKey;
}

export function normalizeText(value: string | null | undefined): string {
  return (value ?? "").trim().toLowerCase();
}

export function sanitizeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read file contents."));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}

export async function compressImageToDataUrl(
  file: Blob,
  maxDimension = 1200,
  quality = 0.82,
): Promise<{ dataUrl: string; blob: Blob; mimeType: string }> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    throw new Error("Image compression requires a browser environment.");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Unsupported or corrupted image file."));
      image.src = objectUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const targetWidth = Math.max(1, Math.round(img.width * scale));
    const targetHeight = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not initialize image canvas.");
    }

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
    const mimeType = "image/jpeg";
    const dataUrl = canvas.toDataURL(mimeType, quality);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error("Could not encode image."));
        },
        mimeType,
        quality,
      );
    });

    return { dataUrl, blob, mimeType };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
