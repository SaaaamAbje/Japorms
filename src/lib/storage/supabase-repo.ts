import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_BUCKETS } from "@/lib/supabase/config";
import type {
  CategoryKey,
  CurrencyCode,
  ItemCondition,
  ProfileSettings,
  PurchaseRecord,
  WardrobeItem,
  WishlistItem,
  WishlistPriority,
  WishlistStatus,
} from "@/lib/types";

interface DbProfile {
  id: string;
  email: string | null;
  full_name: string | null;
  currency: CurrencyCode;
  monthly_budget: number | string;
  style_preferences: string;
  updated_at: string;
}

interface DbWardrobeItem {
  id: string;
  user_id: string;
  name: string;
  category: CategoryKey;
  subcategory: string;
  brand: string | null;
  primary_color: string;
  secondary_color: string | null;
  size: string | null;
  purchase_price: number | string | null;
  purchase_date: string | null;
  condition: ItemCondition;
  image_url: string | null;
  image_path: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

interface DbWishlistItem {
  id: string;
  user_id: string;
  name: string;
  category: CategoryKey;
  subcategory: string | null;
  brand: string | null;
  color: string;
  secondary_color: string | null;
  estimated_price: number | string | null;
  store_name: string | null;
  product_url: string | null;
  priority: WishlistPriority;
  status: WishlistStatus;
  image_url: string | null;
  image_path: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

interface DbPurchaseRecord {
  id: string;
  user_id: string;
  wishlist_item_id: string | null;
  wardrobe_item_id: string | null;
  item_name: string;
  category: CategoryKey;
  brand: string | null;
  estimated_price: number | string | null;
  actual_price: number | string;
  currency: CurrencyCode;
  store_name: string | null;
  purchased_at: string;
  notes: string | null;
  created_at: string;
}

const toNumberOrNull = (v: number | string | null): number | null => {
  if (v === null || v === undefined) return null;
  const n = typeof v === "string" ? Number(v) : v;
  return Number.isFinite(n) ? n : null;
};

function mapProfile(row: DbProfile): ProfileSettings {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    currency: row.currency,
    monthlyBudget: Number(row.monthly_budget) || 0,
    stylePreferences: row.style_preferences ?? "",
    updatedAt: row.updated_at,
  };
}

function mapWardrobe(row: DbWardrobeItem, signedUrl?: string | null): WardrobeItem {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    category: row.category,
    subcategory: row.subcategory,
    brand: row.brand,
    primaryColor: row.primary_color,
    secondaryColor: row.secondary_color,
    size: row.size,
    purchasePrice: toNumberOrNull(row.purchase_price),
    purchaseDate: row.purchase_date,
    condition: row.condition,
    imageUrl: signedUrl ?? row.image_url,
    imagePath: row.image_path,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapWishlist(row: DbWishlistItem, signedUrl?: string | null): WishlistItem {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    category: row.category,
    subcategory: row.subcategory,
    brand: row.brand,
    color: row.color,
    secondaryColor: row.secondary_color,
    estimatedPrice: toNumberOrNull(row.estimated_price),
    storeName: row.store_name,
    productUrl: row.product_url,
    priority: row.priority,
    status: row.status,
    imageUrl: signedUrl ?? row.image_url,
    imagePath: row.image_path,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapPurchase(row: DbPurchaseRecord): PurchaseRecord {
  return {
    id: row.id,
    userId: row.user_id,
    wishlistItemId: row.wishlist_item_id,
    wardrobeItemId: row.wardrobe_item_id,
    itemName: row.item_name,
    category: row.category,
    brand: row.brand,
    estimatedPrice: toNumberOrNull(row.estimated_price),
    actualPrice: Number(row.actual_price) || 0,
    currency: row.currency,
    storeName: row.store_name,
    purchasedAt: row.purchased_at,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

async function resolveSignedUrls(
  client: SupabaseClient,
  bucket: string,
  paths: string[],
): Promise<Map<string, string>> {
  const uniquePaths = Array.from(new Set(paths.filter(Boolean)));
  const result = new Map<string, string>();
  if (uniquePaths.length === 0) return result;

  const { data, error } = await client.storage
    .from(bucket)
    .createSignedUrls(uniquePaths, 60 * 60);
  if (error || !data) return result;

  for (const entry of data) {
    if (entry.path && entry.signedUrl) {
      result.set(entry.path, entry.signedUrl);
    }
  }
  return result;
}

export async function dataUrlToBlob(dataUrl: string): Promise<{ blob: Blob; mimeType: string; ext: string }> {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match || !match[1] || !match[2]) {
    throw new Error("Invalid image data URL.");
  }
  const mimeType = match[1];
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const extMap: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/heic": "heic",
    "image/heif": "heif",
  };
  return {
    blob: new Blob([bytes], { type: mimeType }),
    mimeType,
    ext: extMap[mimeType] ?? "jpg",
  };
}

export async function uploadUserImage(
  client: SupabaseClient,
  bucket: string,
  userId: string,
  itemId: string,
  imageDataUrl: string,
): Promise<{ path: string; signedUrl: string | null }> {
  const { blob, mimeType, ext } = await dataUrlToBlob(imageDataUrl);
  const path = `${userId}/${itemId}-${Date.now()}.${ext}`;

  const { error } = await client.storage.from(bucket).upload(path, blob, {
    contentType: mimeType,
    upsert: true,
  });
  if (error) {
    throw new Error(`Image upload failed: ${error.message}`);
  }

  const { data: signed } = await client.storage
    .from(bucket)
    .createSignedUrl(path, 60 * 60);

  return {
    path,
    signedUrl: signed?.signedUrl ?? null,
  };
}

export async function deleteUserImage(
  client: SupabaseClient,
  bucket: string,
  imagePath: string | null,
): Promise<void> {
  if (!imagePath) return;
  await client.storage.from(bucket).remove([imagePath]);
}

export async function fetchAllUserData(client: SupabaseClient, userId: string, email: string | null) {
  const [profileRes, wardrobeRes, wishlistRes, purchaseRes] = await Promise.all([
    client.from("profiles").select("*").eq("id", userId).maybeSingle(),
    client
      .from("wardrobe_items")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
    client
      .from("wishlist_items")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
    client
      .from("purchase_history")
      .select("*")
      .eq("user_id", userId)
      .order("purchased_at", { ascending: false }),
  ]);

  if (wardrobeRes.error) throw wardrobeRes.error;
  if (wishlistRes.error) throw wishlistRes.error;
  if (purchaseRes.error) throw purchaseRes.error;

  const wardrobeRows = (wardrobeRes.data ?? []) as DbWardrobeItem[];
  const wishlistRows = (wishlistRes.data ?? []) as DbWishlistItem[];

  const [wardrobeUrls, wishlistUrls] = await Promise.all([
    resolveSignedUrls(
      client,
      SUPABASE_BUCKETS.wardrobe,
      wardrobeRows.map((r) => r.image_path ?? "").filter(Boolean),
    ),
    resolveSignedUrls(
      client,
      SUPABASE_BUCKETS.wishlist,
      wishlistRows.map((r) => r.image_path ?? "").filter(Boolean),
    ),
  ]);

  let profile: ProfileSettings;
  if (profileRes.data) {
    profile = mapProfile(profileRes.data as DbProfile);
  } else {
    profile = {
      id: userId,
      email,
      fullName: null,
      currency: "PHP",
      monthlyBudget: 0,
      stylePreferences: "",
      updatedAt: new Date().toISOString(),
    };
    await client.from("profiles").upsert({
      id: userId,
      email,
      currency: "PHP",
      monthly_budget: 0,
      style_preferences: "",
    });
  }

  return {
    profile,
    wardrobeItems: wardrobeRows.map((r) =>
      mapWardrobe(r, r.image_path ? wardrobeUrls.get(r.image_path) : null),
    ),
    wishlistItems: wishlistRows.map((r) =>
      mapWishlist(r, r.image_path ? wishlistUrls.get(r.image_path) : null),
    ),
    purchaseHistory: ((purchaseRes.data ?? []) as DbPurchaseRecord[]).map(mapPurchase),
  };
}

export async function upsertProfileRow(
  client: SupabaseClient,
  profile: ProfileSettings,
): Promise<ProfileSettings> {
  const { data, error } = await client
    .from("profiles")
    .upsert({
      id: profile.id,
      email: profile.email,
      full_name: profile.fullName,
      currency: profile.currency,
      monthly_budget: profile.monthlyBudget,
      style_preferences: profile.stylePreferences,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapProfile(data as DbProfile);
}

export async function insertWardrobeItemRow(
  client: SupabaseClient,
  item: WardrobeItem,
): Promise<WardrobeItem> {
  let imagePath = item.imagePath;
  let signedUrl: string | null = item.imageUrl;

  if (item.imageUrl && item.imageUrl.startsWith("data:image/")) {
    const uploaded = await uploadUserImage(
      client,
      SUPABASE_BUCKETS.wardrobe,
      item.userId,
      item.id,
      item.imageUrl,
    );
    imagePath = uploaded.path;
    signedUrl = uploaded.signedUrl;
  }

  const { data, error } = await client
    .from("wardrobe_items")
    .insert({
      id: item.id,
      user_id: item.userId,
      name: item.name,
      category: item.category,
      subcategory: item.subcategory,
      brand: item.brand,
      primary_color: item.primaryColor,
      secondary_color: item.secondaryColor,
      size: item.size,
      purchase_price: item.purchasePrice,
      purchase_date: item.purchaseDate,
      condition: item.condition,
      image_url: imagePath ? null : signedUrl,
      image_path: imagePath,
      notes: item.notes,
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return mapWardrobe(data as DbWardrobeItem, signedUrl);
}

export async function updateWardrobeItemRow(
  client: SupabaseClient,
  item: WardrobeItem,
  previousImagePath: string | null,
): Promise<WardrobeItem> {
  let imagePath = item.imagePath;
  let signedUrl: string | null = item.imageUrl;

  if (item.imageUrl && item.imageUrl.startsWith("data:image/")) {
    const uploaded = await uploadUserImage(
      client,
      SUPABASE_BUCKETS.wardrobe,
      item.userId,
      item.id,
      item.imageUrl,
    );
    imagePath = uploaded.path;
    signedUrl = uploaded.signedUrl;
    if (previousImagePath && previousImagePath !== imagePath) {
      await deleteUserImage(client, SUPABASE_BUCKETS.wardrobe, previousImagePath);
    }
  } else if (!item.imageUrl && previousImagePath) {
    await deleteUserImage(client, SUPABASE_BUCKETS.wardrobe, previousImagePath);
    imagePath = null;
    signedUrl = null;
  }

  const { data, error } = await client
    .from("wardrobe_items")
    .update({
      name: item.name,
      category: item.category,
      subcategory: item.subcategory,
      brand: item.brand,
      primary_color: item.primaryColor,
      secondary_color: item.secondaryColor,
      size: item.size,
      purchase_price: item.purchasePrice,
      purchase_date: item.purchaseDate,
      condition: item.condition,
      image_url: imagePath ? null : signedUrl,
      image_path: imagePath,
      notes: item.notes,
    })
    .eq("id", item.id)
    .eq("user_id", item.userId)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return mapWardrobe(data as DbWardrobeItem, signedUrl);
}

export async function deleteWardrobeItemRow(
  client: SupabaseClient,
  userId: string,
  itemId: string,
  imagePath: string | null,
): Promise<void> {
  const { error } = await client
    .from("wardrobe_items")
    .delete()
    .eq("id", itemId)
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
  if (imagePath) {
    await deleteUserImage(client, SUPABASE_BUCKETS.wardrobe, imagePath);
  }
}

export async function insertWishlistItemRow(
  client: SupabaseClient,
  item: WishlistItem,
): Promise<WishlistItem> {
  let imagePath = item.imagePath;
  let signedUrl: string | null = item.imageUrl;

  if (item.imageUrl && item.imageUrl.startsWith("data:image/")) {
    const uploaded = await uploadUserImage(
      client,
      SUPABASE_BUCKETS.wishlist,
      item.userId,
      item.id,
      item.imageUrl,
    );
    imagePath = uploaded.path;
    signedUrl = uploaded.signedUrl;
  }

  const { data, error } = await client
    .from("wishlist_items")
    .insert({
      id: item.id,
      user_id: item.userId,
      name: item.name,
      category: item.category,
      subcategory: item.subcategory,
      brand: item.brand,
      color: item.color,
      secondary_color: item.secondaryColor,
      estimated_price: item.estimatedPrice,
      store_name: item.storeName,
      product_url: item.productUrl,
      priority: item.priority,
      status: item.status,
      image_url: imagePath ? null : signedUrl,
      image_path: imagePath,
      notes: item.notes,
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return mapWishlist(data as DbWishlistItem, signedUrl);
}

export async function updateWishlistItemRow(
  client: SupabaseClient,
  item: WishlistItem,
  previousImagePath: string | null,
): Promise<WishlistItem> {
  let imagePath = item.imagePath;
  let signedUrl: string | null = item.imageUrl;

  if (item.imageUrl && item.imageUrl.startsWith("data:image/")) {
    const uploaded = await uploadUserImage(
      client,
      SUPABASE_BUCKETS.wishlist,
      item.userId,
      item.id,
      item.imageUrl,
    );
    imagePath = uploaded.path;
    signedUrl = uploaded.signedUrl;
    if (previousImagePath && previousImagePath !== imagePath) {
      await deleteUserImage(client, SUPABASE_BUCKETS.wishlist, previousImagePath);
    }
  } else if (!item.imageUrl && previousImagePath) {
    await deleteUserImage(client, SUPABASE_BUCKETS.wishlist, previousImagePath);
    imagePath = null;
    signedUrl = null;
  }

  const { data, error } = await client
    .from("wishlist_items")
    .update({
      name: item.name,
      category: item.category,
      subcategory: item.subcategory,
      brand: item.brand,
      color: item.color,
      secondary_color: item.secondaryColor,
      estimated_price: item.estimatedPrice,
      store_name: item.storeName,
      product_url: item.productUrl,
      priority: item.priority,
      status: item.status,
      image_url: imagePath ? null : signedUrl,
      image_path: imagePath,
      notes: item.notes,
    })
    .eq("id", item.id)
    .eq("user_id", item.userId)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return mapWishlist(data as DbWishlistItem, signedUrl);
}

export async function deleteWishlistItemRow(
  client: SupabaseClient,
  userId: string,
  itemId: string,
  imagePath: string | null,
): Promise<void> {
  const { error } = await client
    .from("wishlist_items")
    .delete()
    .eq("id", itemId)
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
  if (imagePath) {
    await deleteUserImage(client, SUPABASE_BUCKETS.wishlist, imagePath);
  }
}

export async function insertPurchaseRecordRow(
  client: SupabaseClient,
  record: PurchaseRecord,
): Promise<PurchaseRecord> {
  const { data, error } = await client
    .from("purchase_history")
    .insert({
      id: record.id,
      user_id: record.userId,
      wishlist_item_id: record.wishlistItemId,
      wardrobe_item_id: record.wardrobeItemId,
      item_name: record.itemName,
      category: record.category,
      brand: record.brand,
      estimated_price: record.estimatedPrice,
      actual_price: record.actualPrice,
      currency: record.currency,
      store_name: record.storeName,
      purchased_at: record.purchasedAt,
      notes: record.notes,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapPurchase(data as DbPurchaseRecord);
}
