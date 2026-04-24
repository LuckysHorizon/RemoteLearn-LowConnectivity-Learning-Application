import { Router } from 'express';
import express from 'express';
import { authenticate } from '../../middleware/auth.js';
import { sendSuccess } from '../../lib/response.js';
import { prisma } from '../../lib/prisma.js';
import path from 'path';

export const contentRoutes = Router();

// ── Media directory — serve as static files (simple & bulletproof) ──
const MEDIA_DIR = path.resolve(process.cwd(), 'media');
contentRoutes.use('/media', express.static(MEDIA_DIR, {
  maxAge: '7d',
  setHeaders: (res, filePath) => {
    const ext = path.extname(filePath).toLowerCase();
    const mimeMap: Record<string, string> = {
      '.mp4': 'video/mp4', '.webm': 'video/webm',
      '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4',
      '.pdf': 'application/pdf', '.mkv': 'video/x-matroska',
    };
    if (mimeMap[ext]) res.setHeader('Content-Type', mimeMap[ext]!);
    res.setHeader('Accept-Ranges', 'bytes');
  },
}));

// GET /api/v1/content/courses — List all published courses
contentRoutes.get('/courses', authenticate, async (_req, res, next) => {
  try {
    const courses = await prisma.course.findMany({
      where: { status: 'PUBLISHED' },
      include: {
        chapters: {
          orderBy: { sequenceOrder: 'asc' },
          include: {
            lessons: {
              where: { status: 'PUBLISHED' },
              orderBy: { sequenceOrder: 'asc' },
              select: {
                id: true,
                title: true,
                mediaType: true,
                durationSeconds: true,
                fileSizeBytes: true,
                sequenceOrder: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    sendSuccess(res, courses);
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/content/courses/:id — Single course detail
contentRoutes.get('/courses/:id', authenticate, async (req, res, next) => {
  try {
    const course = await prisma.course.findUnique({
      where: { id: req.params.id as string },
      include: {
        chapters: {
          orderBy: { sequenceOrder: 'asc' },
          include: {
            lessons: {
              orderBy: { sequenceOrder: 'asc' },
              include: {
                quizzes: {
                  select: { id: true, title: true },
                },
              },
            },
          },
        },
      },
    });

    if (!course) {
      return sendSuccess(res, null);
    }

    sendSuccess(res, course);
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/content/lessons/:id — Single lesson
contentRoutes.get('/lessons/:id', authenticate, async (req, res, next) => {
  try {
    const lesson = await prisma.lesson.findUnique({
      where: { id: req.params.id as string },
      include: {
        chapter: {
          include: { course: true },
        },
        quizzes: {
          select: { id: true, title: true, timeLimitSeconds: true },
        },
      },
    });

    sendSuccess(res, lesson);
  } catch (err) {
    next(err);
  }
});

// ── Offline Download Endpoints ──────────────────────────────────

// POST /api/v1/content/lessons/:id/prepare-offline
contentRoutes.post('/lessons/:id/prepare-offline', authenticate, async (req, res) => {
  try {
    const { prepareLessonForOffline } = await import('./media.service.js');
    const quality = (req.body?.quality as 'low' | 'medium' | 'high') || 'medium';
    const lessonId = req.params.id as string;

    const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
    if (!lesson) {
      return res.status(404).json({ success: false, error: 'Lesson not found' });
    }

    console.log(`[PrepareOffline] Starting: lesson=${lessonId}, quality=${quality}`);
    const result = await prepareLessonForOffline(lessonId, quality);
    console.log(`[PrepareOffline] Done: url=${result.downloadUrl}, size=${result.fileSize}`);

    res.json({ success: true, data: result });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[PrepareOffline] FAILED:`, msg);
    res.status(500).json({ success: false, error: msg });
  }
});

// GET /api/v1/content/lessons/:id/download-status
contentRoutes.get('/lessons/:id/download-status', authenticate, async (req, res, next) => {
  try {
    const { isYouTubeUrl } = await import('./media.service.js');
    const lesson = await prisma.lesson.findUnique({
      where: { id: req.params.id as string },
      select: {
        id: true, mediaType: true,
        localMediaPath: true, localMedia360p: true,
        fileSizeBytes: true, mediaUrl: true,
      },
    });

    if (!lesson) return sendSuccess(res, null);

    sendSuccess(res, {
      lessonId: lesson.id,
      mediaType: lesson.mediaType,
      isYouTube: isYouTubeUrl(lesson.mediaUrl),
      hasLocalFile: !!(lesson.localMediaPath || lesson.localMedia360p),
      localMediaPath: lesson.localMediaPath
        ? `/content/media/${lesson.localMediaPath}`
        : null,
      localMedia360p: lesson.localMedia360p
        ? `/content/media/${lesson.localMedia360p}`
        : null,
      fileSizeBytes: Number(lesson.fileSizeBytes),
    });
  } catch (err) {
    next(err);
  }
});
