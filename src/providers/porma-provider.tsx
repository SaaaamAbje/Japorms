"use client";

import * as React from "react";
import type { User } from "@supabase/supabase-js";
import {
  clearLocalStore,
  createEmptyLocalStore,
  hasLocalUserRecords,
  loadLocalStore,
  saveLocalStore,
} from "@/lib/storage/local-db";
import {
  migrateLocalStoreToSupabase,
  type MigrationReport,
} from "@/lib/storage/migration";
import {
  deleteWardrobeItemRow,
  deleteWishlistItemRow,
  fetchAllUserData,
  insertPurchaseRecordRow,
  insertWardrobeItemRow,
  insertWishlistItemRow,
  updateWardrobeItemRow,
  updateWishlistItemRow,
  upsertProfileRow,
} from "@/lib/storage/supabase-repo";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { calculateBudgetSummary } from "@/lib/intelligence/budget";
import { analyzeWardrobe } from "@/lib/intelligence/analyzer";
import type {
  BudgetSummary,
  CategoryKey,
  DataSourceMode,
  ItemCondition,
  LocalPormaStore,
  PormaDataStats,
  ProfileSettings,
  PurchaseRecord,
  WardrobeAnalysisReport,
  WardrobeItem,
  WishlistItem,
  WishlistPriority,
  WishlistStatus,
} from "@/lib/types";
import { createUuid } from "@/lib/utils";

export interface NewWardrobeInput {
  name: string;
  category: CategoryKey;
  subcategory: string;
  brand: string | null;
  primaryColor: string;
  secondaryColor: string | null;
  size: string | null;
  purchasePrice: number | null;
  purchaseDate: string | null;
  condition: ItemCondition;
  imageUrl: string | null;
  imagePath?: string | null;
  notes: string | null;
}

export interface NewWishlistInput {
  name: string;
  category: CategoryKey;
  subcategory: string | null;
  brand: string | null;
  color: string;
  secondaryColor: string | null;
  estimatedPrice: number | null;
  storeName: string | null;
  productUrl: string | null;
  priority: WishlistPriority;
  status: WishlistStatus;
  imageUrl: string | null;
  imagePath?: string | null;
  notes: string | null;
}

export interface PurchaseInput {
  wishlistItemId: string;
  actualPrice: number;
  purchasedAt: string;
  size: string | null;
  condition: ItemCondition;
  storeName: string | null;
  notes: string | null;
  addToWardrobe: boolean;
  subcategory: string | null;
}

export interface BackupImportReport {
  wardrobeImported: number;
  wishlistImported: number;
  purchasesImported: number;
}

interface PormaContextValue {
  hydrated: boolean;
  loading: boolean;
  error: string | null;
  clearError: () => void;
  mode: DataSourceMode;
  supabaseConfigured: boolean;
  user: User | null;
  hasLocalRecordsToMigrate: boolean;
  profile: ProfileSettings;
  wardrobeItems: WardrobeItem[];
  wishlistItems: WishlistItem[];
  purchaseHistory: PurchaseRecord[];
  stats: PormaDataStats;
  budgetSummary: BudgetSummary;
  analysisReport: WardrobeAnalysisReport;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  addWardrobeItem: (input: NewWardrobeInput) => Promise<WardrobeItem>;
  updateWardrobeItem: (id: string, input: NewWardrobeInput) => Promise<WardrobeItem>;
  deleteWardrobeItem: (id: string) => Promise<void>;
  addWishlistItem: (input: NewWishlistInput) => Promise<WishlistItem>;
  updateWishlistItem: (id: string, input: NewWishlistInput) => Promise<WishlistItem>;
  deleteWishlistItem: (id: string) => Promise<void>;
  markWishlistPurchased: (input: PurchaseInput) => Promise<void>;
  updateProfile: (updates: Partial<Pick<ProfileSettings, "fullName" | "currency" | "monthlyBudget" | "stylePreferences">>) => Promise<void>;
  migrateLocalData: () => Promise<MigrationReport>;
  importBackupData: (rawJson: unknown) => Promise<BackupImportReport>;
  discardLocalRecordsAfterMigration: () => void;
  resetLocalWorkspace: () => void;
  signOut: () => Promise<void>;
}

const PormaContext = React.createContext<PormaContextValue | null>(null);

export function PormaProvider({ children }: { children: React.ReactNode }) {
  const supabaseConfigured = isSupabaseConfigured();
  const [hydrated, setHydrated] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [user, setUser] = React.useState<User | null>(null);
  const [mode, setMode] = React.useState<DataSourceMode>("local");
  const [store, setStore] = React.useState<LocalPormaStore>(() => createEmptyLocalStore());
  const [globalSearch, setGlobalSearch] = React.useState("");
  const [hasLocalRecordsToMigrate, setHasLocalRecordsToMigrate] = React.useState(false);

  const persistLocal = React.useCallback((next: LocalPormaStore) => {
    const result = saveLocalStore(next);
    if (!result.ok) {
      setError(result.error);
    }
  }, []);

  React.useEffect(() => {
    let active = true;

    async function bootstrap() {
      const local = loadLocalStore();
      const client = getSupabaseBrowserClient();

      if (client) {
        try {
          const { data } = await client.auth.getUser();
          if (data.user && active) {
            setUser(data.user);
            setMode("supabase");
            setHasLocalRecordsToMigrate(hasLocalUserRecords(local));
            const remote = await fetchAllUserData(client, data.user.id, data.user.email ?? null);
            if (active) {
              setStore({
                version: 1,
                ...remote,
              });
            }
          } else if (active) {
            setStore(local);
            setMode("local");
          }
        } catch (err) {
          if (active) {
            setError(
              err instanceof Error
                ? `Could not load cloud data: ${err.message}`
                : "Could not load cloud data.",
            );
            setStore(local);
            setMode("local");
          }
        }
      } else if (active) {
        setStore(local);
        setMode("local");
      }

      if (active) {
        setHydrated(true);
        setLoading(false);
      }
    }

    void bootstrap();

    const client = getSupabaseBrowserClient();
    const subscription = client
      ? client.auth.onAuthStateChange((_event, session) => {
          if (!active) return;
          setUser(session?.user ?? null);
        }).data.subscription
      : null;

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, []);

  const stats: PormaDataStats = React.useMemo(() => {
    const wardrobeValue = store.wardrobeItems.reduce(
      (sum, item) => sum + (typeof item.purchasePrice === "number" ? item.purchasePrice : 0),
      0,
    );
    const activeWishlistCount = store.wishlistItems.filter(
      (i) => i.status === "considering" || i.status === "planned",
    ).length;
    return {
      wardrobeCount: store.wardrobeItems.length,
      activeWishlistCount,
      totalWishlistCount: store.wishlistItems.length,
      purchaseCount: store.purchaseHistory.length,
      wardrobeValue,
    };
  }, [store.wardrobeItems, store.wishlistItems, store.purchaseHistory]);

  const budgetSummary = React.useMemo(
    () =>
      calculateBudgetSummary({
        monthlyBudget: store.profile.monthlyBudget,
        currency: store.profile.currency,
        purchaseHistory: store.purchaseHistory,
        wishlistItems: store.wishlistItems,
      }),
    [store.profile.monthlyBudget, store.profile.currency, store.purchaseHistory, store.wishlistItems],
  );

  const analysisReport = React.useMemo(
    () =>
      analyzeWardrobe({
        wardrobeItems: store.wardrobeItems,
        wishlistItems: store.wishlistItems,
        budgetSummary,
      }),
    [store.wardrobeItems, store.wishlistItems, budgetSummary],
  );

  const addWardrobeItem = React.useCallback(
    async (input: NewWardrobeInput): Promise<WardrobeItem> => {
      const now = new Date().toISOString();
      const candidate: WardrobeItem = {
        id: createUuid(),
        userId: user?.id ?? "local-user",
        name: input.name,
        category: input.category,
        subcategory: input.subcategory,
        brand: input.brand,
        primaryColor: input.primaryColor,
        secondaryColor: input.secondaryColor,
        size: input.size,
        purchasePrice: input.purchasePrice,
        purchaseDate: input.purchaseDate,
        condition: input.condition,
        imageUrl: input.imageUrl,
        imagePath: input.imagePath ?? null,
        notes: input.notes,
        createdAt: now,
        updatedAt: now,
      };

      const client = mode === "supabase" ? getSupabaseBrowserClient() : null;
      const saved = client && user ? await insertWardrobeItemRow(client, candidate) : candidate;

      setStore((prev) => {
        const next: LocalPormaStore = {
          ...prev,
          wardrobeItems: [saved, ...prev.wardrobeItems],
        };
        if (mode === "local") persistLocal(next);
        return next;
      });
      return saved;
    },
    [mode, persistLocal, user],
  );

  const updateWardrobeItem = React.useCallback(
    async (id: string, input: NewWardrobeInput): Promise<WardrobeItem> => {
      const existing = store.wardrobeItems.find((i) => i.id === id);
      if (!existing) throw new Error("Wardrobe item not found.");

      const updated: WardrobeItem = {
        ...existing,
        ...input,
        imagePath: input.imageUrl ? (input.imagePath ?? existing.imagePath) : null,
        updatedAt: new Date().toISOString(),
      };

      const client = mode === "supabase" ? getSupabaseBrowserClient() : null;
      const saved =
        client && user
          ? await updateWardrobeItemRow(client, updated, existing.imagePath)
          : updated;

      setStore((prev) => {
        const next: LocalPormaStore = {
          ...prev,
          wardrobeItems: prev.wardrobeItems.map((i) => (i.id === id ? saved : i)),
        };
        if (mode === "local") persistLocal(next);
        return next;
      });
      return saved;
    },
    [mode, persistLocal, store.wardrobeItems, user],
  );

  const deleteWardrobeItem = React.useCallback(
    async (id: string): Promise<void> => {
      const existing = store.wardrobeItems.find((i) => i.id === id);
      if (!existing) return;

      const client = mode === "supabase" ? getSupabaseBrowserClient() : null;
      if (client && user) {
        await deleteWardrobeItemRow(client, user.id, id, existing.imagePath);
      }

      setStore((prev) => {
        const next: LocalPormaStore = {
          ...prev,
          wardrobeItems: prev.wardrobeItems.filter((i) => i.id !== id),
        };
        if (mode === "local") persistLocal(next);
        return next;
      });
    },
    [mode, persistLocal, store.wardrobeItems, user],
  );

  const addWishlistItem = React.useCallback(
    async (input: NewWishlistInput): Promise<WishlistItem> => {
      const now = new Date().toISOString();
      const candidate: WishlistItem = {
        id: createUuid(),
        userId: user?.id ?? "local-user",
        name: input.name,
        category: input.category,
        subcategory: input.subcategory,
        brand: input.brand,
        color: input.color,
        secondaryColor: input.secondaryColor,
        estimatedPrice: input.estimatedPrice,
        storeName: input.storeName,
        productUrl: input.productUrl,
        priority: input.priority,
        status: input.status,
        imageUrl: input.imageUrl,
        imagePath: input.imagePath ?? null,
        notes: input.notes,
        createdAt: now,
        updatedAt: now,
      };

      const client = mode === "supabase" ? getSupabaseBrowserClient() : null;
      const saved = client && user ? await insertWishlistItemRow(client, candidate) : candidate;

      setStore((prev) => {
        const next: LocalPormaStore = {
          ...prev,
          wishlistItems: [saved, ...prev.wishlistItems],
        };
        if (mode === "local") persistLocal(next);
        return next;
      });
      return saved;
    },
    [mode, persistLocal, user],
  );

  const updateWishlistItem = React.useCallback(
    async (id: string, input: NewWishlistInput): Promise<WishlistItem> => {
      const existing = store.wishlistItems.find((i) => i.id === id);
      if (!existing) throw new Error("Wishlist item not found.");

      const updated: WishlistItem = {
        ...existing,
        ...input,
        imagePath: input.imageUrl ? (input.imagePath ?? existing.imagePath) : null,
        updatedAt: new Date().toISOString(),
      };

      const client = mode === "supabase" ? getSupabaseBrowserClient() : null;
      const saved =
        client && user
          ? await updateWishlistItemRow(client, updated, existing.imagePath)
          : updated;

      setStore((prev) => {
        const next: LocalPormaStore = {
          ...prev,
          wishlistItems: prev.wishlistItems.map((i) => (i.id === id ? saved : i)),
        };
        if (mode === "local") persistLocal(next);
        return next;
      });
      return saved;
    },
    [mode, persistLocal, store.wishlistItems, user],
  );

  const deleteWishlistItem = React.useCallback(
    async (id: string): Promise<void> => {
      const existing = store.wishlistItems.find((i) => i.id === id);
      if (!existing) return;

      const client = mode === "supabase" ? getSupabaseBrowserClient() : null;
      if (client && user) {
        await deleteWishlistItemRow(client, user.id, id, existing.imagePath);
      }

      setStore((prev) => {
        const next: LocalPormaStore = {
          ...prev,
          wishlistItems: prev.wishlistItems.filter((i) => i.id !== id),
        };
        if (mode === "local") persistLocal(next);
        return next;
      });
    },
    [mode, persistLocal, store.wishlistItems, user],
  );

  const markWishlistPurchased = React.useCallback(
    async (input: PurchaseInput): Promise<void> => {
      const wish = store.wishlistItems.find((i) => i.id === input.wishlistItemId);
      if (!wish) throw new Error("Wishlist item not found.");

      const now = new Date().toISOString();
      const client = mode === "supabase" ? getSupabaseBrowserClient() : null;

      let createdWardrobe: WardrobeItem | null = null;
      if (input.addToWardrobe) {
        const newWardrobeCandidate: WardrobeItem = {
          id: createUuid(),
          userId: user?.id ?? "local-user",
          name: wish.name,
          category: wish.category,
          subcategory: input.subcategory || wish.subcategory || "Other",
          brand: wish.brand,
          primaryColor: wish.color,
          secondaryColor: wish.secondaryColor,
          size: input.size,
          purchasePrice: input.actualPrice,
          purchaseDate: input.purchasedAt,
          condition: input.condition,
          imageUrl: wish.imageUrl,
          imagePath: null,
          notes: input.notes ?? wish.notes,
          createdAt: now,
          updatedAt: now,
        };
        createdWardrobe =
          client && user
            ? await insertWardrobeItemRow(client, newWardrobeCandidate)
            : newWardrobeCandidate;
      }

      const updatedWish: WishlistItem = {
        ...wish,
        status: "purchased",
        updatedAt: now,
      };
      const savedWish =
        client && user
          ? await updateWishlistItemRow(client, updatedWish, wish.imagePath)
          : updatedWish;

      const purchaseCandidate: PurchaseRecord = {
        id: createUuid(),
        userId: user?.id ?? "local-user",
        wishlistItemId: wish.id,
        wardrobeItemId: createdWardrobe?.id ?? null,
        itemName: wish.name,
        category: wish.category,
        brand: wish.brand,
        estimatedPrice: wish.estimatedPrice,
        actualPrice: input.actualPrice,
        currency: store.profile.currency,
        storeName: input.storeName ?? wish.storeName,
        purchasedAt: input.purchasedAt,
        notes: input.notes,
        createdAt: now,
      };

      const savedPurchase =
        client && user
          ? await insertPurchaseRecordRow(client, purchaseCandidate)
          : purchaseCandidate;

      setStore((prev) => {
        const next: LocalPormaStore = {
          ...prev,
          wardrobeItems: createdWardrobe
            ? [createdWardrobe, ...prev.wardrobeItems]
            : prev.wardrobeItems,
          wishlistItems: prev.wishlistItems.map((i) =>
            i.id === savedWish.id ? savedWish : i,
          ),
          purchaseHistory: [savedPurchase, ...prev.purchaseHistory],
        };
        if (mode === "local") persistLocal(next);
        return next;
      });
    },
    [mode, persistLocal, store.profile.currency, store.wishlistItems, user],
  );

  const updateProfile = React.useCallback(
    async (
      updates: Partial<
        Pick<ProfileSettings, "fullName" | "currency" | "monthlyBudget" | "stylePreferences">
      >,
    ) => {
      const nextProfile: ProfileSettings = {
        ...store.profile,
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      const client = mode === "supabase" ? getSupabaseBrowserClient() : null;
      const savedProfile =
        client && user ? await upsertProfileRow(client, nextProfile) : nextProfile;

      setStore((prev) => {
        const next: LocalPormaStore = { ...prev, profile: savedProfile };
        if (mode === "local") persistLocal(next);
        return next;
      });
    },
    [mode, persistLocal, store.profile, user],
  );

  const migrateLocalData = React.useCallback(async (): Promise<MigrationReport> => {
    const client = getSupabaseBrowserClient();
    if (!client || !user) {
      throw new Error("Sign in to a connected Supabase account to migrate local data.");
    }
    const local = loadLocalStore();
    const report = await migrateLocalStoreToSupabase(
      client,
      user.id,
      user.email ?? null,
      local,
    );
    const remote = await fetchAllUserData(client, user.id, user.email ?? null);
    setStore({ version: 1, ...remote });
    return report;
  }, [user]);

  const importBackupData = React.useCallback(
    async (rawJson: unknown): Promise<BackupImportReport> => {
      if (!rawJson || typeof rawJson !== "object") {
        throw new Error("Invalid backup file format.");
      }
      const data = rawJson as Partial<LocalPormaStore>;
      const incomingWardrobe = Array.isArray(data.wardrobeItems)
        ? data.wardrobeItems
        : [];
      const incomingWishlist = Array.isArray(data.wishlistItems)
        ? data.wishlistItems
        : [];
      const incomingPurchases = Array.isArray(data.purchaseHistory)
        ? data.purchaseHistory
        : [];

      if (
        incomingWardrobe.length === 0 &&
        incomingWishlist.length === 0 &&
        incomingPurchases.length === 0 &&
        !data.profile
      ) {
        throw new Error("This backup file contains no Japorms records.");
      }

      const existingWardrobeIds = new Set(store.wardrobeItems.map((i) => i.id));
      const existingWishlistIds = new Set(store.wishlistItems.map((i) => i.id));
      const existingPurchaseIds = new Set(store.purchaseHistory.map((i) => i.id));

      const newWardrobe = incomingWardrobe.filter(
        (i): i is WardrobeItem =>
          Boolean(i && typeof i.id === "string" && typeof i.name === "string") &&
          !existingWardrobeIds.has(i.id),
      );
      const newWishlist = incomingWishlist.filter(
        (i): i is WishlistItem =>
          Boolean(i && typeof i.id === "string" && typeof i.name === "string") &&
          !existingWishlistIds.has(i.id),
      );
      const newPurchases = incomingPurchases.filter(
        (i): i is PurchaseRecord =>
          Boolean(i && typeof i.id === "string" && typeof i.itemName === "string") &&
          !existingPurchaseIds.has(i.id),
      );

      const targetUserId = user?.id ?? "local-user";
      const client = mode === "supabase" ? getSupabaseBrowserClient() : null;

      const savedWardrobe: WardrobeItem[] = [];
      const savedWishlist: WishlistItem[] = [];
      const savedPurchases: PurchaseRecord[] = [];

      if (client && user) {
        for (const item of newWardrobe) {
          savedWardrobe.push(
            await insertWardrobeItemRow(client, { ...item, userId: targetUserId }),
          );
        }
        for (const item of newWishlist) {
          savedWishlist.push(
            await insertWishlistItemRow(client, { ...item, userId: targetUserId }),
          );
        }
        for (const rec of newPurchases) {
          savedPurchases.push(
            await insertPurchaseRecordRow(client, { ...rec, userId: targetUserId }),
          );
        }
      } else {
        for (const item of newWardrobe) {
          savedWardrobe.push({ ...item, userId: targetUserId });
        }
        for (const item of newWishlist) {
          savedWishlist.push({ ...item, userId: targetUserId });
        }
        for (const rec of newPurchases) {
          savedPurchases.push({ ...rec, userId: targetUserId });
        }
      }

      let nextProfile = store.profile;
      if (data.profile && typeof data.profile === "object") {
        const mergedProfile: ProfileSettings = {
          ...store.profile,
          fullName: data.profile.fullName ?? store.profile.fullName,
          currency: data.profile.currency ?? store.profile.currency,
          monthlyBudget:
            typeof data.profile.monthlyBudget === "number"
              ? data.profile.monthlyBudget
              : store.profile.monthlyBudget,
          stylePreferences:
            typeof data.profile.stylePreferences === "string"
              ? data.profile.stylePreferences
              : store.profile.stylePreferences,
          updatedAt: new Date().toISOString(),
        };
        nextProfile =
          client && user
            ? await upsertProfileRow(client, mergedProfile)
            : mergedProfile;
      }

      setStore((prev) => {
        const next: LocalPormaStore = {
          ...prev,
          profile: nextProfile,
          wardrobeItems: [...savedWardrobe, ...prev.wardrobeItems],
          wishlistItems: [...savedWishlist, ...prev.wishlistItems],
          purchaseHistory: [...savedPurchases, ...prev.purchaseHistory],
        };
        if (mode === "local") persistLocal(next);
        return next;
      });

      return {
        wardrobeImported: savedWardrobe.length,
        wishlistImported: savedWishlist.length,
        purchasesImported: savedPurchases.length,
      };
    },
    [mode, persistLocal, store.profile, store.purchaseHistory, store.wardrobeItems, store.wishlistItems, user],
  );

  const discardLocalRecordsAfterMigration = React.useCallback(() => {
    clearLocalStore();
    setHasLocalRecordsToMigrate(false);
  }, []);

  const resetLocalWorkspace = React.useCallback(() => {
    clearLocalStore();
    setStore(createEmptyLocalStore());
    setHasLocalRecordsToMigrate(false);
  }, []);

  const signOut = React.useCallback(async () => {
    const client = getSupabaseBrowserClient();
    if (client) {
      await client.auth.signOut();
    }
    setUser(null);
    setMode("local");
    setStore(loadLocalStore());
  }, []);

  const value = React.useMemo<PormaContextValue>(
    () => ({
      hydrated,
      loading,
      error,
      clearError: () => setError(null),
      mode,
      supabaseConfigured,
      user,
      hasLocalRecordsToMigrate,
      profile: store.profile,
      wardrobeItems: store.wardrobeItems,
      wishlistItems: store.wishlistItems,
      purchaseHistory: store.purchaseHistory,
      stats,
      budgetSummary,
      analysisReport,
      globalSearch,
      setGlobalSearch,
      addWardrobeItem,
      updateWardrobeItem,
      deleteWardrobeItem,
      addWishlistItem,
      updateWishlistItem,
      deleteWishlistItem,
      markWishlistPurchased,
      updateProfile,
      migrateLocalData,
      importBackupData,
      discardLocalRecordsAfterMigration,
      resetLocalWorkspace,
      signOut,
    }),
    [
      hydrated,
      loading,
      error,
      mode,
      supabaseConfigured,
      user,
      hasLocalRecordsToMigrate,
      store,
      stats,
      budgetSummary,
      analysisReport,
      globalSearch,
      addWardrobeItem,
      updateWardrobeItem,
      deleteWardrobeItem,
      addWishlistItem,
      updateWishlistItem,
      deleteWishlistItem,
      markWishlistPurchased,
      updateProfile,
      migrateLocalData,
      importBackupData,
      discardLocalRecordsAfterMigration,
      resetLocalWorkspace,
      signOut,
    ],
  );

  return <PormaContext.Provider value={value}>{children}</PormaContext.Provider>;
}

export function usePorma() {
  const ctx = React.useContext(PormaContext);
  if (!ctx) {
    throw new Error("usePorma must be used inside PormaProvider.");
  }
  return ctx;
}
