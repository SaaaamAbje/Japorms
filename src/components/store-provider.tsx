"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { defaultSettings } from "@/data/settings";
import * as db from "@/lib/db";
import type { PurchaseStatus, Settings, WardrobeItem, WishlistItem } from "@/types";

interface Store {
  ready: boolean;
  error: string;
  wardrobe: WardrobeItem[];
  wishlist: WishlistItem[];
  settings: Settings;
  /** Each action resolves to false if the browser could not save the change. */
  saveClothing: (item: Omit<WardrobeItem, "id"> & { id?: string }) => Promise<boolean>;
  removeClothing: (id: string) => Promise<boolean>;
  addWish: (item: Omit<WishlistItem, "id">) => Promise<boolean>;
  updateWish: (item: WishlistItem) => Promise<boolean>;
  removeWish: (id: string) => Promise<boolean>;
  setWishStatus: (id: string, status: PurchaseStatus) => Promise<boolean>;
  updateSettings: (patch: Partial<Settings>) => Promise<boolean>;
  reset: () => Promise<boolean>;
  /** Increments on reset so views can drop stale local state. */
  resetCount: number;
}

const StoreContext = createContext<Store | null>(null);
const newId = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;

/** State is mirrored to IndexedDB, so it stays in this browser across reloads. */
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [settings, setSettings] = useState(defaultSettings);
  const [resetCount, setResetCount] = useState(0);

  useEffect(() => {
    Promise.all([db.readAll<WardrobeItem>("wardrobe"), db.readAll<WishlistItem>("wishlist"), db.readAll<Settings>("settings")])
      .then(([clothes, wishes, [saved]]) => {
        setWardrobe(clothes);
        setWishlist(wishes);
        setSettings({ ...defaultSettings, ...saved });
        // Ask the browser not to evict this data when disk space runs low.
        navigator.storage?.persist?.();
      })
      .catch(() => setError("This browser is blocking storage, so nothing you add can be saved. Try a normal (not private) window."))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () =>
      document.documentElement.classList.toggle(
        "dark",
        settings.theme === "dark" || (settings.theme === "system" && media.matches),
      );
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [settings.theme]);

  async function commit(write: () => Promise<void>, apply: () => void) {
    try {
      await write();
    } catch {
      setError("That change could not be saved. Your browser storage may be full or blocked.");
      return false;
    }
    setError("");
    apply();
    return true;
  }

  const upsert = <T extends { id: string }>(list: T[], item: T) =>
    list.some((i) => i.id === item.id) ? list.map((i) => (i.id === item.id ? item : i)) : [item, ...list];

  const store: Store = {
    ready,
    error,
    wardrobe,
    wishlist,
    settings,
    resetCount,
    saveClothing: (input) => {
      const item = { ...input, id: input.id ?? newId() };
      return commit(() => db.put("wardrobe", item), () => setWardrobe((list) => upsert(list, item)));
    },
    removeClothing: (id) => commit(() => db.remove("wardrobe", id), () => setWardrobe((list) => list.filter((i) => i.id !== id))),
    addWish: (input) => {
      const item = { ...input, id: newId() };
      return commit(() => db.put("wishlist", item), () => setWishlist((list) => upsert(list, item)));
    },
    updateWish: (item) => commit(() => db.put("wishlist", item), () => setWishlist((list) => upsert(list, item))),
    removeWish: (id) => commit(() => db.remove("wishlist", id), () => setWishlist((list) => list.filter((i) => i.id !== id))),
    setWishStatus: (id, status) => {
      const found = wishlist.find((i) => i.id === id);
      if (!found) return Promise.resolve(false);
      const item = { ...found, status };
      return commit(() => db.put("wishlist", item), () => setWishlist((list) => upsert(list, item)));
    },
    updateSettings: (patch) => {
      const next = { ...settings, ...patch };
      return commit(() => db.put("settings", next, "current"), () => setSettings(next));
    },
    reset: () =>
      commit(db.clearAll, () => {
        setWardrobe([]);
        setWishlist([]);
        setSettings(defaultSettings);
        setResetCount((n) => n + 1);
      }),
  };

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}
