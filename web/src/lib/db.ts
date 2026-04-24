import Dexie, { type Table } from 'dexie';

/* ═══════════════════════════════════════════════════════════════
   VIDYAPATH IndexedDB — Dexie.js
   Offline-first local database for all student-facing data.
   ═══════════════════════════════════════════════════════════════ */

export interface LocalLesson {
  id: string;
  chapterId: string;
  courseId: string;
  title: string;
  description: string;
  mediaType: 'VIDEO' | 'PDF' | 'AUDIO';
  mediaUrl: string;
  mediaUrl360p?: string;
  durationSeconds: number;
  fileSizeBytes: number;
  keyPoints: string[];
  sequenceOrder: number;
  downloadStatus: 'none' | 'downloading' | 'cached' | 'failed';
  cachedAt?: Date;
}

export interface LocalCourse {
  id: string;
  title: string;
  subject: string;
  grade: string;
  language: string;
  thumbnailUrl: string;
  isPublished: boolean;
}

export interface LocalChapter {
  id: string;
  courseId: string;
  title: string;
  sequenceOrder: number;
}

export interface LocalProgress {
  id: string;
  lessonId: string;
  userId: string;
  percentage: number;
  positionSeconds: number;
  completedAt?: Date;
  localUpdatedAt: Date;
  serverSyncedAt?: Date;
}

export interface LocalQuizAttempt {
  id: string;
  quizId: string;
  userId: string;
  scorePercentage: number;
  answers: Record<string, unknown>[];
  timeTakenSeconds: number;
  submittedAt: Date;
  synced: boolean;
}

export interface LocalQuiz {
  id: string;
  lessonId: string;
  title: string;
  timeLimitSeconds: number;
  passPercentage: number;
  questions: QuizQuestion[];
}

export interface QuizQuestion {
  id: string;
  text: string;
  type: 'MCQ' | 'SHORT_ANSWER';
  options?: { id: string; text: string }[];
  correctOptionId?: string;
  correctKeywords?: string[];
  explanation: string;
  points: number;
}

export interface SyncQueueItem {
  localId?: number;
  type: 'progress' | 'quizAttempt';
  payload: Record<string, unknown>;
  createdAt: Date;
  attempts: number;
}

export interface LocalLanguagePack {
  langCode: string;
  langName: string;
  translations: Record<string, string>;
  version: number;
}

class VidyapathDB extends Dexie {
  lessons!: Table<LocalLesson>;
  courses!: Table<LocalCourse>;
  chapters!: Table<LocalChapter>;
  progress!: Table<LocalProgress>;
  quizAttempts!: Table<LocalQuizAttempt>;
  quizzes!: Table<LocalQuiz>;
  syncQueue!: Table<SyncQueueItem>;
  languagePacks!: Table<LocalLanguagePack>;

  constructor() {
    super('VidyapathDB');
    this.version(1).stores({
      lessons:       '&id, chapterId, courseId, mediaType, downloadStatus',
      courses:       '&id, subject, grade',
      chapters:      '&id, courseId',
      progress:      '&id, lessonId, [userId+lessonId]',
      quizAttempts:  '&id, quizId, submittedAt, synced',
      quizzes:       '&id, lessonId',
      syncQueue:     '++localId, type, createdAt',
      languagePacks: '&langCode',
    });
  }
}

export const db = new VidyapathDB();
