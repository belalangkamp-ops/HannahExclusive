import type {
  BookPage,
  ColorPalette,
  IdeaNote,
  MediaItem,
  PictureBook,
  StudioBackup,
} from '../types/studio';

const DB_NAME = 'HannahExclusiveDB';
const DB_VERSION = 1;

export type StoreName = 'books' | 'media' | 'pages' | 'ideas' | 'palettes';

const STORES: StoreName[] = ['books', 'media', 'pages', 'ideas', 'palettes'];

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB ist in diesem Browser nicht verfügbar.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      for (const storeName of STORES) {
        if (!db.objectStoreNames.contains(storeName)) {
          db.createObjectStore(storeName, { keyPath: 'id' });
        }
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(
        request.error ??
          new Error('Der lokale Speicher konnte nicht geöffnet werden.'),
      );
  });
}

async function getAll<T>(storeName: StoreName): Promise<T[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result ?? []) as T[]);
    req.onerror = () =>
      reject(req.error ?? new Error('Daten konnten nicht geladen werden.'));
    tx.oncomplete = () => db.close();
  });
}

async function putItem<T extends { id: string }>(
  storeName: StoreName,
  item: T,
): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(item);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () =>
      reject(
        tx.error ??
          new Error('Speichern fehlgeschlagen. Eventuell ist der Browser-Speicher voll.'),
      );
  });
}

async function putMany<T extends { id: string }>(
  storeName: StoreName,
  items: T[],
): Promise<void> {
  if (items.length === 0) return;
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    for (const item of items) {
      store.put(item);
    }
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () =>
      reject(tx.error ?? new Error('Mehrere Einträge konnten nicht gespeichert werden.'));
  });
}

async function deleteItem(storeName: StoreName, id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () =>
      reject(tx.error ?? new Error('Eintrag konnte nicht gelöscht werden.'));
  });
}

export interface LoadedStudioData {
  books: PictureBook[];
  media: MediaItem[];
  pages: BookPage[];
  ideas: IdeaNote[];
  palettes: ColorPalette[];
}

export async function loadAllStudioData(): Promise<LoadedStudioData> {
  const [books, media, pages, ideas, palettes] = await Promise.all([
    getAll<PictureBook>('books'),
    getAll<MediaItem>('media'),
    getAll<BookPage>('pages'),
    getAll<IdeaNote>('ideas'),
    getAll<ColorPalette>('palettes'),
  ]);
  return { books, media, pages, ideas, palettes };
}

export const dbApi = {
  saveBook: (book: PictureBook) => putItem('books', book),
  deleteBook: (id: string) => deleteItem('books', id),
  saveMedia: (item: MediaItem) => putItem('media', item),
  saveManyMedia: (items: MediaItem[]) => putMany('media', items),
  deleteMedia: (id: string) => deleteItem('media', id),
  savePage: (page: BookPage) => putItem('pages', page),
  saveManyPages: (pages: BookPage[]) => putMany('pages', pages),
  deletePage: (id: string) => deleteItem('pages', id),
  saveIdea: (idea: IdeaNote) => putItem('ideas', idea),
  deleteIdea: (id: string) => deleteItem('ideas', id),
  savePalette: (palette: ColorPalette) => putItem('palettes', palette),
  deletePalette: (id: string) => deleteItem('palettes', id),
};

export async function replaceAllStudioData(backup: StudioBackup): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES, 'readwrite');
    for (const storeName of STORES) {
      tx.objectStore(storeName).clear();
    }
    for (const book of backup.books) tx.objectStore('books').put(book);
    for (const item of backup.media) tx.objectStore('media').put(item);
    for (const page of backup.pages) tx.objectStore('pages').put(page);
    for (const idea of backup.ideas) tx.objectStore('ideas').put(idea);
    for (const palette of backup.palettes) tx.objectStore('palettes').put(palette);

    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () =>
      reject(tx.error ?? new Error('Das Backup konnte nicht wiederhergestellt werden.'));
  });
}

export async function getStorageEstimate(): Promise<{
  usageBytes: number;
  quotaBytes: number;
} | null> {
  try {
    if (navigator.storage && typeof navigator.storage.estimate === 'function') {
      const estimate = await navigator.storage.estimate();
      return {
        usageBytes: estimate.usage ?? 0,
        quotaBytes: estimate.quota ?? 0,
      };
    }
  } catch {
    return null;
  }
  return null;
}
