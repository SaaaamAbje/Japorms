import { z } from "zod";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  CATEGORY_KEYS,
  CATEGORY_MAP,
  MAX_IMAGE_SIZE_BYTES,
} from "./constants";
import type { CategoryKey } from "./types";

const categoryEnum = z.enum(CATEGORY_KEYS as [CategoryKey, ...CategoryKey[]]);

const conditionEnum = z.enum(["new", "like_new", "good", "fair", "worn"]);

const priorityEnum = z.enum(["high", "medium", "low"]);

const wishlistStatusEnum = z.enum([
  "considering",
  "planned",
  "purchased",
  "archived",
]);

const currencyEnum = z.enum(["PHP", "USD", "EUR", "GBP", "JPY", "SGD"]);

const optionalNullableString = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .transform((v) => (v.length === 0 ? null : v))
    .nullable()
    .optional()
    .transform((v) => v ?? null);

const optionalPrice = z
  .union([z.number(), z.string(), z.null(), z.undefined()])
  .transform((val) => {
    if (val === null || val === undefined || val === "") return null;
    const num = typeof val === "string" ? Number(val) : val;
    return Number.isFinite(num) ? num : NaN;
  })
  .refine((val) => val === null || (Number.isFinite(val) && val >= 0 && val <= 10_000_000), {
    message: "Price must be a valid non-negative number.",
  });

const httpUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .optional()
  .nullable()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine(
    (v) => {
      if (!v) return true;
      try {
        const parsed = new URL(v);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Product URL must start with http:// or https://" },
  );

export const wardrobeItemInputSchema = z
  .object({
    name: z.string().trim().min(1, "Item name is required.").max(120),
    category: categoryEnum,
    subcategory: z.string().trim().min(1, "Subcategory is required.").max(60),
    brand: optionalNullableString(80),
    primaryColor: z.string().trim().min(1, "Primary color is required.").max(40),
    secondaryColor: optionalNullableString(40),
    size: optionalNullableString(30),
    purchasePrice: optionalPrice,
    purchaseDate: optionalNullableString(30),
    condition: conditionEnum,
    imageUrl: optionalNullableString(12_000_000),
    imagePath: optionalNullableString(500),
    notes: optionalNullableString(1000),
  })
  .refine(
    (data) => {
      const allowed = CATEGORY_MAP[data.category].subcategories;
      return allowed.includes(data.subcategory);
    },
    {
      message: "Subcategory does not belong to the selected category.",
      path: ["subcategory"],
    },
  );

export const wishlistItemInputSchema = z.object({
  name: z.string().trim().min(1, "Item name is required.").max(120),
  category: categoryEnum,
  subcategory: optionalNullableString(60),
  brand: optionalNullableString(80),
  color: z.string().trim().min(1, "Color is required.").max(40),
  secondaryColor: optionalNullableString(40),
  estimatedPrice: optionalPrice,
  storeName: optionalNullableString(100),
  productUrl: httpUrlSchema,
  priority: priorityEnum,
  status: wishlistStatusEnum.default("considering"),
  imageUrl: optionalNullableString(12_000_000),
  imagePath: optionalNullableString(500),
  notes: optionalNullableString(1000),
});

export const purchaseConfirmationSchema = z.object({
  actualPrice: z
    .union([z.number(), z.string()])
    .transform((v) => (typeof v === "string" ? Number(v) : v))
    .refine((v) => Number.isFinite(v) && v >= 0 && v <= 10_000_000, {
      message: "Actual purchase price must be a valid non-negative number.",
    }),
  purchasedAt: z.string().trim().min(1, "Purchase date is required.").max(30),
  size: optionalNullableString(30),
  condition: conditionEnum.default("new"),
  storeName: optionalNullableString(100),
  notes: optionalNullableString(1000),
  addToWardrobe: z.boolean().default(true),
  subcategory: optionalNullableString(60),
});

export const profileSettingsSchema = z.object({
  fullName: optionalNullableString(100),
  currency: currencyEnum.default("PHP"),
  monthlyBudget: z
    .union([z.number(), z.string()])
    .transform((v) => (typeof v === "string" ? Number(v) : v))
    .refine((v) => Number.isFinite(v) && v >= 0 && v <= 100_000_000, {
      message: "Monthly budget must be a non-negative number.",
    }),
  stylePreferences: z.string().trim().max(500).default(""),
});

export function validateImageFile(
  file: Pick<File, "type" | "size" | "name">,
): { valid: true } | { valid: false; error: string } {
  const allowed = ALLOWED_IMAGE_MIME_TYPES as readonly string[];
  const lowerName = file.name.toLowerCase();
  const hasAllowedExtension = /\.(jpe?g|png|webp|heic|heif)$/.test(lowerName);

  if (!allowed.includes(file.type) && !hasAllowedExtension) {
    return {
      valid: false,
      error: "Please upload a JPEG, PNG, WebP, or HEIC image file.",
    };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: "Image size must be 8 MB or smaller.",
    };
  }
  if (file.size === 0) {
    return {
      valid: false,
      error: "The selected image file is empty.",
    };
  }
  return { valid: true };
}
