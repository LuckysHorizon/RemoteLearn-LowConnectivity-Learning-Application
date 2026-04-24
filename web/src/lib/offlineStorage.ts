import { openDB, type IDBPDatabase } from 'idb';

// ── Types ──────────────────────────────────────────────────────

export interface DownloadRecord {
  lessonId: string;
  title: string;
  mediaType: 'VIDEO' | 'PDF' | 'AUDIO';
  quality: 'low' | 'medium' | 'high';
  fileSizeBytes: number;
  chapterTitle: string;
  courseSubject: string;
  courseTitle: string;
  cacheKey: string;
  downloadedAt: number;
}

export interface StorageEstimate {
  usedBytes: number;
  totalBytes: number;
  usedFormatted: string;
  totalFormatted: string;
  percentage: number;
}

// ── Constants ──────────────────────────────────────────────────

const DB_NAME = 'vidyapath-offline';
const DB_VERSION = 1;
const STORE_NAME = 'downloads';
const CACHE_NAME = 'vidyapath-offline-media';

// ── Helpers ────────────────────────────────────────────────────

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

// Convert internal cache key to a valid HTTPS URL for Cache API
// Cache API only accepts http:// or https:// schemes
function toCacheUrl(key: string): string {
  if (key.startsWith('http://') || key.startsWith('https://')) return key;
  // Transform vidyapath-offline://lessonId → https://offline.vidyapath.local/media/lessonId
  const id = key.replace(/^vidyapath-offline:\/\//, '');
  return `https://offline.vidyapath.local/media/${id}`;
}

// ── IndexedDB ──────────────────────────────────────────────────

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDB(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'lessonId' });
          store.createIndex('by-subject', 'courseSubject');
          store.createIndex('by-date', 'downloadedAt');
        }
      },
    });
  }
  return dbPromise;
}

// Save a download record
export async function saveDownloadRecord(record: DownloadRecord): Promise<void> {
  const db = await getDB();
  await db.put(STORE_NAME, record);
}

// Get a single download record
export async function getDownloadRecord(lessonId: string): Promise<DownloadRecord | undefined> {
  const db = await getDB();
  return db.get(STORE_NAME, lessonId);
}

// Get all download records
export async function getAllDownloads(): Promise<DownloadRecord[]> {
  const db = await getDB();
  return db.getAll(STORE_NAME);
}

// Delete a download record
export async function deleteDownloadRecord(lessonId: string): Promise<void> {
  const db = await getDB();
  await db.delete(STORE_NAME, lessonId);
}

// Clear all download records
export async function clearAllDownloadRecords(): Promise<void> {
  const db = await getDB();
  await db.clear(STORE_NAME);
}

// ── Cache API ──────────────────────────────────────────────────

// Save a media blob to the cache
export async function saveMediaToCache(
  cacheKey: string,
  blob: Blob,
  contentType: string,
): Promise<void> {
  const cache = await caches.open(CACHE_NAME);
  // Cache API requires a valid http/https URL as the key
  const url = toCacheUrl(cacheKey);
  const request = new Request(url);
  const response = new Response(blob, {
    headers: {
      'Content-Type': contentType,
      'Content-Length': String(blob.size),
      'X-Cached-At': new Date().toISOString(),
    },
  });
  await cache.put(request, response);
}

// Retrieve media from cache
export async function getMediaFromCache(cacheKey: string): Promise<Response | undefined> {
  const cache = await caches.open(CACHE_NAME);
  const url = toCacheUrl(cacheKey);
  const response = await cache.match(url);
  return response || undefined;
}

// Delete a single item from cache
export async function deleteMediaFromCache(cacheKey: string): Promise<boolean> {
  const cache = await caches.open(CACHE_NAME);
  return cache.delete(toCacheUrl(cacheKey));
}

// Clear the entire offline media cache
export async function clearAllMediaCache(): Promise<void> {
  await caches.delete(CACHE_NAME);
}

// ── Combined Operations ────────────────────────────────────────

// Full download: save blob to cache + metadata to IndexedDB
export async function saveOfflineLesson(
  record: DownloadRecord,
  blob: Blob,
  contentType: string,
): Promise<void> {
  await saveMediaToCache(record.cacheKey, blob, contentType);
  await saveDownloadRecord(record);
}

// Full delete: remove from cache + IndexedDB
export async function removeOfflineLesson(lessonId: string): Promise<void> {
  const record = await getDownloadRecord(lessonId);
  if (record) {
    await deleteMediaFromCache(record.cacheKey);
    await deleteDownloadRecord(lessonId);
  }
}

// Full clear: wipe everything
export async function clearAllOfflineContent(): Promise<void> {
  await clearAllMediaCache();
  await clearAllDownloadRecords();
}

// Check if a lesson is available offline
export async function isLessonOffline(lessonId: string): Promise<boolean> {
  const record = await getDownloadRecord(lessonId);
  if (!record) return false;
  const cached = await getMediaFromCache(record.cacheKey);
  return !!cached;
}

// Get offline media blob for a lesson
export async function getOfflineLessonMedia(lessonId: string): Promise<Blob | null> {
  const record = await getDownloadRecord(lessonId);
  if (!record) return null;
  const response = await getMediaFromCache(record.cacheKey);
  if (!response) return null;
  return response.blob();
}

// ── Storage Estimate ───────────────────────────────────────────

export async function getStorageEstimate(): Promise<StorageEstimate> {
  if (navigator.storage?.estimate) {
    const { usage, quota } = await navigator.storage.estimate();
    const used = usage || 0;
    const total = quota || 0;
    return {
      usedBytes: used,
      totalBytes: total,
      usedFormatted: formatBytes(used),
      totalFormatted: formatBytes(total),
      percentage: total > 0 ? Math.round((used / total) * 100) : 0,
    };
  }
  return {
    usedBytes: 0,
    totalBytes: 0,
    usedFormatted: '0 B',
    totalFormatted: 'Unknown',
    percentage: 0,
  };
}

// ── Get total downloaded size ──────────────────────────────────

export async function getTotalDownloadedSize(): Promise<number> {
  const records = await getAllDownloads();
  return records.reduce((sum, r) => sum + r.fileSizeBytes, 0);
}
