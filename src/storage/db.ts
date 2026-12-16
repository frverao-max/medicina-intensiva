import type { AttachmentMeta, InkNotebookData, PageNode } from '../types/workspace';

const DB_NAME = 'medicina_intensiva_workspace_v1';
const DB_VERSION = 1;

const STORE_PAGES = 'pages';
const STORE_INK = 'ink';
const STORE_ATTACHMENTS_META = 'attachments_meta';
const STORE_ATTACHMENTS_BLOB = 'attachments_blob';
const STORE_SETTINGS = 'settings';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PAGES)) {
        db.createObjectStore(STORE_PAGES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_INK)) {
        db.createObjectStore(STORE_INK, { keyPath: 'pageId' });
      }
      if (!db.objectStoreNames.contains(STORE_ATTACHMENTS_META)) {
        const store = db.createObjectStore(STORE_ATTACHMENTS_META, { keyPath: 'id' });
        store.createIndex('by_page', 'pageId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_ATTACHMENTS_BLOB)) {
        db.createObjectStore(STORE_ATTACHMENTS_BLOB, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
        db.createObjectStore(STORE_SETTINGS, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function reqToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function loadAllPages(): Promise<PageNode[]> {
  const db = await openDB();
  const tx = db.transaction(STORE_PAGES, 'readonly');
  const rows = await reqToPromise(tx.objectStore(STORE_PAGES).getAll());
  return (rows as PageNode[]) || [];
}

export async function savePagesBulk(pages: PageNode[]): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_PAGES, 'readwrite');
  const store = tx.objectStore(STORE_PAGES);
  for (const page of pages) {
    store.put(page);
  }
  await txDone(tx);
}

export async function savePage(page: PageNode): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_PAGES, 'readwrite');
  tx.objectStore(STORE_PAGES).put(page);
  await txDone(tx);
}

export async function deletePagesByIds(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = await openDB();
  const tx = db.transaction(
    [STORE_PAGES, STORE_INK, STORE_ATTACHMENTS_META, STORE_ATTACHMENTS_BLOB],
    'readwrite'
  );
  const pageStore = tx.objectStore(STORE_PAGES);
  const inkStore = tx.objectStore(STORE_INK);
  const metaStore = tx.objectStore(STORE_ATTACHMENTS_META);
  const blobStore = tx.objectStore(STORE_ATTACHMENTS_BLOB);
  const metaIdx = metaStore.index('by_page');

  for (const id of ids) {
    pageStore.delete(id);
    inkStore.delete(id);
    const metas = (await reqToPromise(metaIdx.getAll(id))) as AttachmentMeta[];
    for (const m of metas) {
      metaStore.delete(m.id);
      blobStore.delete(m.id);
    }
  }
  await txDone(tx);
}

export async function replaceAllPages(pages: PageNode[]): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_PAGES, 'readwrite');
  const store = tx.objectStore(STORE_PAGES);
  store.clear();
  for (const p of pages) {
    store.put(p);
  }
  await txDone(tx);
}

export async function loadInkForPage(pageId: string): Promise<InkNotebookData | null> {
  const db = await openDB();
  const tx = db.transaction(STORE_INK, 'readonly');
  const row = await reqToPromise(tx.objectStore(STORE_INK).get(pageId));
  if (!row) return null;
  return (row as { pageId: string; data: InkNotebookData }).data;
}

export async function saveInkForPage(pageId: string, data: InkNotebookData): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_INK, 'readwrite');
  tx.objectStore(STORE_INK).put({ pageId, data });
  await txDone(tx);
}

export async function loadAllInk(): Promise<Record<string, InkNotebookData>> {
  const db = await openDB();
  const tx = db.transaction(STORE_INK, 'readonly');
  const rows = (await reqToPromise(tx.objectStore(STORE_INK).getAll())) as Array<{
    pageId: string;
    data: InkNotebookData;
  }>;
  const out: Record<string, InkNotebookData> = {};
  for (const r of rows) {
    out[r.pageId] = r.data;
  }
  return out;
}

export async function replaceAllInk(inkMap: Record<string, InkNotebookData>): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_INK, 'readwrite');
  const store = tx.objectStore(STORE_INK);
  store.clear();
  for (const [pageId, data] of Object.entries(inkMap)) {
    store.put({ pageId, data });
  }
  await txDone(tx);
}

export async function loadAttachmentsMetaForPage(pageId: string): Promise<AttachmentMeta[]> {
  const db = await openDB();
  const tx = db.transaction(STORE_ATTACHMENTS_META, 'readonly');
  const idx = tx.objectStore(STORE_ATTACHMENTS_META).index('by_page');
  const rows = (await reqToPromise(idx.getAll(pageId))) as AttachmentMeta[];
  return rows.sort((a, b) => b.createdAt - a.createdAt);
}

export async function loadAllAttachmentsMeta(): Promise<AttachmentMeta[]> {
  const db = await openDB();
  const tx = db.transaction(STORE_ATTACHMENTS_META, 'readonly');
  return (await reqToPromise(tx.objectStore(STORE_ATTACHMENTS_META).getAll())) as AttachmentMeta[];
}

export async function saveAttachment(meta: AttachmentMeta, blob: Blob): Promise<void> {
  const db = await openDB();
  const tx = db.transaction([STORE_ATTACHMENTS_META, STORE_ATTACHMENTS_BLOB], 'readwrite');
  tx.objectStore(STORE_ATTACHMENTS_META).put(meta);
  tx.objectStore(STORE_ATTACHMENTS_BLOB).put({ id: meta.id, blob });
  await txDone(tx);
}

export async function updateAttachmentMeta(meta: AttachmentMeta): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_ATTACHMENTS_META, 'readwrite');
  tx.objectStore(STORE_ATTACHMENTS_META).put(meta);
  await txDone(tx);
}

export async function loadAttachmentBlob(id: string): Promise<Blob | null> {
  const db = await openDB();
  const tx = db.transaction(STORE_ATTACHMENTS_BLOB, 'readonly');
  const row = await reqToPromise(tx.objectStore(STORE_ATTACHMENTS_BLOB).get(id));
  if (!row) return null;
  return (row as { id: string; blob: Blob }).blob;
}

export async function deleteAttachment(id: string): Promise<void> {
  const db = await openDB();
  const tx = db.transaction([STORE_ATTACHMENTS_META, STORE_ATTACHMENTS_BLOB], 'readwrite');
  tx.objectStore(STORE_ATTACHMENTS_META).delete(id);
  tx.objectStore(STORE_ATTACHMENTS_BLOB).delete(id);
  await txDone(tx);
}

export async function getSetting<T>(key: string): Promise<T | null> {
  const db = await openDB();
  const tx = db.transaction(STORE_SETTINGS, 'readonly');
  const row = await reqToPromise(tx.objectStore(STORE_SETTINGS).get(key));
  return row ? ((row as { key: string; value: T }).value ?? null) : null;
}

export async function setSetting<T>(key: string, value: T): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_SETTINGS, 'readwrite');
  tx.objectStore(STORE_SETTINGS).put({ key, value });
  await txDone(tx);
}
