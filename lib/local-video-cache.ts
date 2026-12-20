const DB_NAME = "dubbingnow-local-videos";
const STORE_NAME = "sources";
const MAX_ENTRIES = 5;

interface StoredVideo {
  jobId: string;
  file: File;
  savedAt: number;
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "jobId" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveJobSourceVideo(
  jobId: string,
  file: File,
): Promise<void> {
  const db = await openDb();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.put({ jobId, file, savedAt: Date.now() } satisfies StoredVideo);
      const getAll = store.getAll();
      getAll.onsuccess = () => {
        const rows = (getAll.result as StoredVideo[]).sort(
          (a, b) => b.savedAt - a.savedAt,
        );
        for (const extra of rows.slice(MAX_ENTRIES)) {
          store.delete(extra.jobId);
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    });
  } catch {
    // Ignore storage quota or private browsing errors.
  } finally {
    db.close();
  }
}

export async function loadJobSourceVideo(jobId: string): Promise<File | null> {
  const db = await openDb();
  if (!db) return null;
  try {
    return await new Promise<File | null>((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(jobId);
      req.onsuccess = () => {
        const row = req.result as StoredVideo | undefined;
        resolve(row?.file instanceof File ? row.file : null);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  } finally {
    db.close();
  }
}
