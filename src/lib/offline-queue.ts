/**
 * Offline-First IndexedDB Mutation Queue for /dashboard/floor-terminal
 * Guarantees idempotency via client_mutation_id (UUID v4) so repeated syncs never double-count piece-rate pay.
 */

export interface FloorScanMutation {
  client_mutation_id: string;
  bundle_code: string;
  line_code: string;
  op_code: string;
  op_name: string;
  operator_code: string;
  operator_name: string;
  completed_qty: number;
  sam_minutes: number;
  piece_rate: number;
  actual_minutes_spent: number;
  scanned_at: string;
  status: "pending" | "synced";
}

const DB_NAME = "garmentplanet_offline_db";
const STORE_NAME = "scan_mutations";
const DB_VERSION = 1;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "client_mutation_id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function enqueueScanMutation(mutation: FloorScanMutation): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(mutation);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Graceful fallback if IndexedDB is blocked in private browsing
  }
}

export async function getAllScanMutations(): Promise<FloorScanMutation[]> {
  try {
    const db = await openDb();
    return await new Promise<FloorScanMutation[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = (req.result as FloorScanMutation[]) ?? [];
        rows.sort((a, b) => b.scanned_at.localeCompare(a.scanned_at));
        resolve(rows);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function markMutationsSynced(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      for (const id of ids) {
        const getReq = store.get(id);
        getReq.onsuccess = () => {
          const existing = getReq.result as FloorScanMutation | undefined;
          if (existing) {
            store.put({ ...existing, status: "synced" });
          }
        };
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore
  }
}

export function generateMutationId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
