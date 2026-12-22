// A minimal IndexedDB wrapper. One record per item, so two open tabs don't overwrite each other's lists.
export type StoreName = "wardrobe" | "wishlist" | "settings";

let connection: Promise<IDBDatabase> | undefined;

function open() {
  connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("porma", 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("wardrobe", { keyPath: "id" });
      request.result.createObjectStore("wishlist", { keyPath: "id" });
      request.result.createObjectStore("settings");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return connection;
}

async function run(stores: StoreName[], mode: IDBTransactionMode, work: (tx: IDBTransaction) => void) {
  const db = await open();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(stores, mode);
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
    work(tx);
  });
}

export async function readAll<T>(store: StoreName) {
  let request!: IDBRequest;
  await run([store], "readonly", (tx) => { request = tx.objectStore(store).getAll(); });
  return request.result as T[];
}

export const put = (store: StoreName, value: unknown, key?: IDBValidKey) =>
  run([store], "readwrite", (tx) => { tx.objectStore(store).put(value, key); });

export const remove = (store: StoreName, id: string) =>
  run([store], "readwrite", (tx) => { tx.objectStore(store).delete(id); });

export const clearAll = () =>
  run(["wardrobe", "wishlist", "settings"], "readwrite", (tx) => {
    for (const name of ["wardrobe", "wishlist", "settings"]) tx.objectStore(name).clear();
  });
