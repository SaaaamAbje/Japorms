import type { SupabaseClient } from "@supabase/supabase-js";
import type { LocalPormaStore } from "@/lib/types";
import {
  insertPurchaseRecordRow,
  insertWardrobeItemRow,
  insertWishlistItemRow,
  upsertProfileRow,
} from "./supabase-repo";

export interface MigrationReport {
  wardrobeMigrated: number;
  wishlistMigrated: number;
  purchasesMigrated: number;
  errors: string[];
}

/**
 * Safely migrates user-entered local records to Supabase under the authenticated user's ID.
 * Never deletes local records automatically — the caller asks the user to confirm deletion
 * only after reviewing a successful report.
 */
export async function migrateLocalStoreToSupabase(
  client: SupabaseClient,
  userId: string,
  email: string | null,
  localStore: LocalPormaStore,
): Promise<MigrationReport> {
  const report: MigrationReport = {
    wardrobeMigrated: 0,
    wishlistMigrated: 0,
    purchasesMigrated: 0,
    errors: [],
  };

  try {
    await upsertProfileRow(client, {
      ...localStore.profile,
      id: userId,
      email,
    });
  } catch (err) {
    report.errors.push(
      `Profile settings: ${err instanceof Error ? err.message : "Failed to migrate."}`,
    );
  }

  for (const item of localStore.wardrobeItems) {
    try {
      await insertWardrobeItemRow(client, { ...item, userId });
      report.wardrobeMigrated += 1;
    } catch (err) {
      report.errors.push(
        `Wardrobe item "${item.name}": ${err instanceof Error ? err.message : "Failed to migrate."}`,
      );
    }
  }

  for (const item of localStore.wishlistItems) {
    try {
      await insertWishlistItemRow(client, { ...item, userId });
      report.wishlistMigrated += 1;
    } catch (err) {
      report.errors.push(
        `Wishlist item "${item.name}": ${err instanceof Error ? err.message : "Failed to migrate."}`,
      );
    }
  }

  for (const record of localStore.purchaseHistory) {
    try {
      await insertPurchaseRecordRow(client, { ...record, userId });
      report.purchasesMigrated += 1;
    } catch (err) {
      report.errors.push(
        `Purchase record "${record.itemName}": ${err instanceof Error ? err.message : "Failed to migrate."}`,
      );
    }
  }

  return report;
}
