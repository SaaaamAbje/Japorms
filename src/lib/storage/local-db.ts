import {
  DEFAULT_CURRENCY,
  LOCAL_STORAGE_KEY,
  LOCAL_STORAGE_VERSION,
} from "@/lib/constants";
import type { LocalPormaStore } from "@/lib/types";

export function createEmptyLocalStore(): LocalPormaStore {
  return {
    version: LOCAL_STORAGE_VERSION,
    profile: {
      id: "local-user",
      email: null,
      fullName: null,
      currency: DEFAULT_CURRENCY,
      monthlyBudget: 0,
      stylePreferences: "",
      updatedAt: new Date().toISOString(),
    },
    wardrobeItems: [],
    wishlistItems: [],
    purchaseHistory: [],
  };
}

export function loadLocalStore(): LocalPormaStore {
  if (typeof window === "undefined") {
    return createEmptyLocalStore();
  }

  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      return createEmptyLocalStore();
    }
    const parsed = JSON.parse(raw) as Partial<LocalPormaStore>;
    const empty = createEmptyLocalStore();

    return {
      version: LOCAL_STORAGE_VERSION,
      profile: {
        ...empty.profile,
        ...(parsed.profile ?? {}),
      },
      wardrobeItems: Array.isArray(parsed.wardrobeItems) ? parsed.wardrobeItems : [],
      wishlistItems: Array.isArray(parsed.wishlistItems) ? parsed.wishlistItems : [],
      purchaseHistory: Array.isArray(parsed.purchaseHistory) ? parsed.purchaseHistory : [],
    };
  } catch {
    return createEmptyLocalStore();
  }
}

export function saveLocalStore(store: LocalPormaStore): { ok: true } | { ok: false; error: string } {
  if (typeof window === "undefined") {
    return { ok: false, error: "Local storage is unavailable." };
  }

  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(store));
    return { ok: true };
  } catch (err) {
    const message =
      err instanceof Error && err.name === "QuotaExceededError"
        ? "Browser storage limit reached. Try using smaller images or connecting Supabase Storage."
        : "Could not save data locally.";
    return { ok: false, error: message };
  }
}

export function clearLocalStore(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(LOCAL_STORAGE_KEY);
}

export function hasLocalUserRecords(store: LocalPormaStore): boolean {
  return (
    store.wardrobeItems.length > 0 ||
    store.wishlistItems.length > 0 ||
    store.purchaseHistory.length > 0
  );
}
