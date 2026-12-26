import type { LetterPage } from '../config/letterPages';

const DB_NAME = 'a-little-piece-of-my-heart';
const STORE_NAME = 'letter-pages';
const DB_VERSION = 1;

interface StoredLetterRecord {
  id: string;
  name: string;
  blob: Blob;
  order: number;
  addedAt: number;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Unable to open local letter storage.'));
  });
}

function recordToLetterPage(record: StoredLetterRecord): LetterPage {
  return {
    id: record.id,
    src: URL.createObjectURL(record.blob),
    name: record.name,
    source: 'uploaded',
    addedAt: record.addedAt,
  };
}

export async function loadStoredLetterPages(): Promise<LetterPage[]> {
  if (typeof indexedDB === 'undefined') {
    return [];
  }

  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      const records = (request.result as StoredLetterRecord[]).sort((a, b) => a.order - b.order);
      resolve(records.map(recordToLetterPage));
    };
    request.onerror = () => reject(request.error ?? new Error('Unable to read saved letter pages.'));
  });
}

export async function saveUploadedLetterFiles(files: File[], existingCount: number): Promise<LetterPage[]> {
  if (typeof indexedDB === 'undefined' || files.length === 0) {
    return [];
  }

  const db = await openDatabase();
  const baseTime = Date.now();
  const records: StoredLetterRecord[] = files.map((file, index) => ({
    id: `uploaded-${baseTime}-${index}-${Math.random().toString(36).slice(2, 8)}`,
    name: file.name || `Page ${existingCount + index + 1}`,
    blob: file,
    order: existingCount + index,
    addedAt: baseTime + index,
  }));

  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    for (const record of records) {
      store.put(record);
    }
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Unable to save letter pages.'));
  });

  return records.map(recordToLetterPage);
}

export async function deleteStoredLetterPage(id: string): Promise<void> {
  if (typeof indexedDB === 'undefined') {
    return;
  }

  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    store.delete(id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Unable to remove letter page.'));
  });
}

export async function reorderStoredLetterPages(orderedIds: string[]): Promise<void> {
  if (typeof indexedDB === 'undefined') {
    return;
  }

  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const getAllRequest = store.getAll();

    getAllRequest.onsuccess = () => {
      const map = new Map<string, StoredLetterRecord>();
      for (const record of getAllRequest.result as StoredLetterRecord[]) {
        map.set(record.id, record);
      }
      orderedIds.forEach((id, index) => {
        const record = map.get(id);
        if (record) {
          store.put({ ...record, order: index });
        }
      });
    };

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Unable to reorder letter pages.'));
  });
}
