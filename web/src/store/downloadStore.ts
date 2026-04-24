import { create } from 'zustand';
import api from '@/lib/api';
import {
  type DownloadRecord,
  type StorageEstimate,
  saveOfflineLesson,
  removeOfflineLesson,
  clearAllOfflineContent,
  getAllDownloads,
  getStorageEstimate,
  getTotalDownloadedSize,
  formatBytes,
} from '@/lib/offlineStorage';

// ── Types ──────────────────────────────────────────────────────

export type DownloadQuality = 'low' | 'medium' | 'high';

export interface DownloadProgress {
  lessonId: string;
  status: 'preparing' | 'downloading' | 'complete' | 'error';
  progress: number; // 0-100
  error?: string;
}

interface DownloadState {
  // State
  downloads: DownloadRecord[];
  queue: Map<string, DownloadProgress>;
  quality: DownloadQuality;
  storage: StorageEstimate | null;
  totalDownloadedSize: number;
  initialized: boolean;

  // Actions
  initialize: () => Promise<void>;
  refreshDownloads: () => Promise<void>;
  refreshStorage: () => Promise<void>;
  setQuality: (quality: DownloadQuality) => void;
  startDownload: (lesson: LessonDownloadInfo) => Promise<void>;
  removeDownload: (lessonId: string) => Promise<void>;
  clearAll: () => Promise<void>;
  isDownloaded: (lessonId: string) => boolean;
  getProgress: (lessonId: string) => DownloadProgress | undefined;
}

export interface LessonDownloadInfo {
  id: string;
  title: string;
  mediaType: 'VIDEO' | 'PDF' | 'AUDIO';
  fileSizeBytes: number;
  chapterTitle: string;
  courseSubject: string;
  courseTitle: string;
}

// ── Helpers ────────────────────────────────────────────────────

const QUALITY_KEY = 'vidyapath_download_quality';

function loadQuality(): DownloadQuality {
  try {
    const val = localStorage.getItem(QUALITY_KEY);
    if (val === 'low' || val === 'medium' || val === 'high') return val;
  } catch { /* ignore */ }
  return 'medium';
}

// Content type map
const CONTENT_TYPES: Record<string, string> = {
  VIDEO: 'video/mp4',
  PDF: 'application/pdf',
  AUDIO: 'audio/mpeg',
};

// ── Store ──────────────────────────────────────────────────────

export const useDownloadStore = create<DownloadState>((set, get) => ({
  downloads: [],
  queue: new Map(),
  quality: loadQuality(),
  storage: null,
  totalDownloadedSize: 0,
  initialized: false,

  initialize: async () => {
    if (get().initialized) return;
    const downloads = await getAllDownloads();
    const storage = await getStorageEstimate();
    const totalDownloadedSize = await getTotalDownloadedSize();
    set({ downloads, storage, totalDownloadedSize, initialized: true });
  },

  refreshDownloads: async () => {
    const downloads = await getAllDownloads();
    const totalDownloadedSize = await getTotalDownloadedSize();
    set({ downloads, totalDownloadedSize });
  },

  refreshStorage: async () => {
    const storage = await getStorageEstimate();
    const totalDownloadedSize = await getTotalDownloadedSize();
    set({ storage, totalDownloadedSize });
  },

  setQuality: (quality: DownloadQuality) => {
    localStorage.setItem(QUALITY_KEY, quality);
    set({ quality });
  },

  startDownload: async (lesson: LessonDownloadInfo) => {
    const { quality, queue } = get();
    const lessonId = lesson.id;

    // Don't start if already in progress
    if (queue.has(lessonId)) return;

    // Helper to update queue
    const updateQueue = (status: DownloadProgress['status'], progress: number, error?: string) => {
      const q = new Map(get().queue);
      q.set(lessonId, { lessonId, status, progress, error });
      set({ queue: q });
    };

    updateQueue('preparing', 5);

    try {
      // Step 1: Ask backend to prepare the download (may take time for yt-dlp)
      console.log(`[DL] Preparing: ${lessonId}, quality=${quality}`);
      const { data: prepRes } = await api.post(
        `/content/lessons/${lessonId}/prepare-offline`,
        { quality },
        { timeout: 600_000 }, // 10 min — yt-dlp can be slow
      );

      if (!prepRes.success || !prepRes.data) {
        const errDetail = prepRes.error || 'Backend failed to prepare download';
        throw new Error(errDetail);
      }

      const { downloadUrl, fileSize } = prepRes.data;
      console.log(`[DL] Prepared: url=${downloadUrl}, size=${fileSize}`);

      // Step 2: Download the blob using axios with progress
      updateQueue('downloading', 15);

      const blobResponse = await api.get(downloadUrl, {
        responseType: 'blob',
        timeout: 300_000, // 5 min for blob download
        onDownloadProgress: (evt) => {
          if (evt.total && evt.total > 0) {
            const pct = Math.round((evt.loaded / evt.total) * 75) + 15; // 15-90%
            updateQueue('downloading', Math.min(pct, 90));
          }
        },
      });

      const blob: Blob = blobResponse.data;
      const contentType = CONTENT_TYPES[lesson.mediaType] || 'application/octet-stream';
      const cacheKey = `vidyapath-offline://${lessonId}`;

      console.log(`[DL] Blob received: ${blob.size} bytes`);

      // Step 3: Save to Cache API + IndexedDB
      updateQueue('downloading', 95);

      const record: DownloadRecord = {
        lessonId,
        title: lesson.title,
        mediaType: lesson.mediaType,
        quality,
        fileSizeBytes: blob.size || fileSize || 0,
        chapterTitle: lesson.chapterTitle,
        courseSubject: lesson.courseSubject,
        courseTitle: lesson.courseTitle,
        cacheKey,
        downloadedAt: Date.now(),
      };

      await saveOfflineLesson(record, blob, contentType);

      // Step 4: Complete
      updateQueue('complete', 100);
      console.log(`[DL] Complete: ${lessonId}`);

      // Refresh downloads list
      await get().refreshDownloads();
      await get().refreshStorage();

      // Remove from queue after a short delay
      setTimeout(() => {
        const q = new Map(get().queue);
        q.delete(lessonId);
        set({ queue: q });
      }, 2000);

    } catch (err: unknown) {
      let errMsg = 'Download failed';
      if (err && typeof err === 'object' && 'response' in err) {
        // Axios error — try to get server message
        const axErr = err as { response?: { data?: { error?: string } }; message?: string };
        errMsg = axErr.response?.data?.error || axErr.message || errMsg;
      } else if (err instanceof Error) {
        errMsg = err.message;
      }

      console.error(`[DL] Failed: ${lessonId}:`, errMsg);
      updateQueue('error', 0, errMsg);

      // Remove from queue after showing error
      setTimeout(() => {
        const q = new Map(get().queue);
        q.delete(lessonId);
        set({ queue: q });
      }, 5000);
    }
  },

  removeDownload: async (lessonId: string) => {
    await removeOfflineLesson(lessonId);
    await get().refreshDownloads();
    await get().refreshStorage();
  },

  clearAll: async () => {
    await clearAllOfflineContent();
    set({ downloads: [], totalDownloadedSize: 0 });
    await get().refreshStorage();
  },

  isDownloaded: (lessonId: string) => {
    return get().downloads.some((d) => d.lessonId === lessonId);
  },

  getProgress: (lessonId: string) => {
    return get().queue.get(lessonId);
  },
}));

// Export formatBytes for use in components
export { formatBytes };
