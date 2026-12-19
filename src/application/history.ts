import {
  purchases,
  restore,
  type Purchase,
  type Snapshot,
} from "../domain/history.ts";
export interface Store {
  read(): string | null;
  replace(snapshot: string): void;
  clear(): void;
}
export function history(store: Store, clock = Date.now) {
  function save(items: Purchase[]) {
    const snapshot: Snapshot = { savedAt: clock(), items: purchases(items) };
    store.replace(JSON.stringify(snapshot));
  }
  function read() {
    try {
      const raw = store.read();
      return raw === null ? null : restore(raw, clock());
    } catch {
      try {
        store.clear();
      } catch {
        /* The cache may be read-only. */
      }
      return null;
    }
  }
  async function refresh(remote: () => Promise<Purchase[]>) {
    let items: Purchase[];
    try {
      items = await remote();
    } catch (error) {
      const cached = read();
      if (cached === null)
        throw new Error("Offline history unavailable", { cause: error });
      return cached;
    }
    save(items);
    return items;
  }
  return { load: () => read() ?? [], save, refresh };
}
