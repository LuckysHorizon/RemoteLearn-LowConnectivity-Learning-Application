import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth.js';
import { sendSuccess, sendError } from '../../lib/response.js';
import { prisma } from '../../lib/prisma.js';

export const adminRoutes = Router();

// All admin routes require authentication + ADMIN role
adminRoutes.use(authenticate, requireRole('ADMIN'));

// ═══════════════════════════════════════════════════════════════
// COURSES
// ═══════════════════════════════════════════════════════════════

// GET /api/v1/admin/courses — List all courses (including drafts)
adminRoutes.get('/courses', async (_req, res, next) => {
  try {
    const courses = await prisma.course.findMany({
      include: {
        chapters: {
          orderBy: { sequenceOrder: 'asc' },
          include: {
            lessons: {
              orderBy: { sequenceOrder: 'asc' },
            },
            _count: { select: { lessons: true } },
          },
        },
        _count: { select: { chapters: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    sendSuccess(res, courses);
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/admin/courses — Create course
adminRoutes.post('/courses', async (req, res, next) => {
  try {
    const { title, subject, grade, language, description, status } = req.body;
    const course = await prisma.course.create({
      data: {
        title,
        subject,
        grade,
        language: language || 'hi',
        description: description || null,
        status: status || 'DRAFT',
      },
    });
    sendSuccess(res, course, 201);
  } catch (err) {
    next(err);
  }
});

// PUT /api/v1/admin/courses/:id — Update course
adminRoutes.put('/courses/:id', async (req, res, next) => {
  try {
    const { title, subject, grade, language, description, status } = req.body;
    const course = await prisma.course.update({
      where: { id: req.params.id },
      data: {
        ...(title !== undefined && { title }),
        ...(subject !== undefined && { subject }),
        ...(grade !== undefined && { grade }),
        ...(language !== undefined && { language }),
        ...(description !== undefined && { description }),
        ...(status !== undefined && { status }),
      },
    });
    sendSuccess(res, course);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/v1/admin/courses/:id — Delete course (cascades)
adminRoutes.delete('/courses/:id', async (req, res, next) => {
  try {
    await prisma.course.delete({ where: { id: req.params.id } });
    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
});

// ═══════════════════════════════════════════════════════════════
// CHAPTERS
// ═══════════════════════════════════════════════════════════════

// POST /api/v1/admin/chapters — Create chapter
adminRoutes.post('/chapters', async (req, res, next) => {
  try {
    const { courseId, title, sequenceOrder } = req.body;
    const maxOrder = await prisma.chapter.aggregate({
      where: { courseId },
      _max: { sequenceOrder: true },
    });
    const chapter = await prisma.chapter.create({
      data: {
        courseId,
        title,
        sequenceOrder: sequenceOrder ?? ((maxOrder._max.sequenceOrder || 0) + 1),
      },
    });
    sendSuccess(res, chapter, 201);
  } catch (err) {
    next(err);
  }
});

// PUT /api/v1/admin/chapters/:id — Update chapter
adminRoutes.put('/chapters/:id', async (req, res, next) => {
  try {
    const { title, sequenceOrder } = req.body;
    const chapter = await prisma.chapter.update({
      where: { id: req.params.id },
      data: {
        ...(title !== undefined && { title }),
        ...(sequenceOrder !== undefined && { sequenceOrder }),
      },
    });
    sendSuccess(res, chapter);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/v1/admin/chapters/:id — Delete chapter (cascades lessons)
adminRoutes.delete('/chapters/:id', async (req, res, next) => {
  try {
    await prisma.chapter.delete({ where: { id: req.params.id } });
    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
});

// ═══════════════════════════════════════════════════════════════
// LESSONS
// ═══════════════════════════════════════════════════════════════

// POST /api/v1/admin/lessons — Create lesson
adminRoutes.post('/lessons', async (req, res, next) => {
  try {
    const {
      chapterId, title, description, mediaType, mediaUrl,
      mediaUrl360p, durationSeconds, fileSizeBytes, keyPoints, status,
    } = req.body;

    const maxOrder = await prisma.lesson.aggregate({
      where: { chapterId },
      _max: { sequenceOrder: true },
    });

    const lesson = await prisma.lesson.create({
      data: {
        chapterId,
        title,
        description: description || null,
        mediaType,
        mediaUrl: mediaUrl || '',
        mediaUrl360p: mediaUrl360p || null,
        durationSeconds: durationSeconds || 0,
        fileSizeBytes: fileSizeBytes ? BigInt(fileSizeBytes) : BigInt(0),
        keyPoints: keyPoints || null,
        sequenceOrder: (maxOrder._max.sequenceOrder || 0) + 1,
        status: status || 'DRAFT',
      },
    });
    sendSuccess(res, lesson, 201);
  } catch (err) {
    next(err);
  }
});

// PUT /api/v1/admin/lessons/:id — Update lesson
adminRoutes.put('/lessons/:id', async (req, res, next) => {
  try {
    const {
      title, description, mediaType, mediaUrl,
      mediaUrl360p, durationSeconds, fileSizeBytes, keyPoints, status, sequenceOrder,
    } = req.body;

    const lesson = await prisma.lesson.update({
      where: { id: req.params.id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(mediaType !== undefined && { mediaType }),
        ...(mediaUrl !== undefined && { mediaUrl }),
        ...(mediaUrl360p !== undefined && { mediaUrl360p }),
        ...(durationSeconds !== undefined && { durationSeconds }),
        ...(fileSizeBytes !== undefined && { fileSizeBytes: BigInt(fileSizeBytes) }),
        ...(keyPoints !== undefined && { keyPoints }),
        ...(status !== undefined && { status }),
        ...(sequenceOrder !== undefined && { sequenceOrder }),
      },
    });
    sendSuccess(res, lesson);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/v1/admin/lessons/:id — Delete lesson
adminRoutes.delete('/lessons/:id', async (req, res, next) => {
  try {
    await prisma.lesson.delete({ where: { id: req.params.id } });
    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
});

// ═══════════════════════════════════════════════════════════════
// QUIZZES
// ═══════════════════════════════════════════════════════════════

// GET /api/v1/admin/quizzes — List all quizzes
adminRoutes.get('/quizzes', async (_req, res, next) => {
  try {
    const quizzes = await prisma.quiz.findMany({
      include: {
        lesson: {
          select: {
            title: true,
            chapter: { select: { title: true, course: { select: { subject: true, grade: true } } } },
          },
        },
        _count: { select: { attempts: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    sendSuccess(res, quizzes);
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/admin/quizzes — Create quiz
adminRoutes.post('/quizzes', async (req, res, next) => {
  try {
    const { lessonId, title, timeLimitSeconds, passPercentage, questions } = req.body;
    const quiz = await prisma.quiz.create({
      data: {
        lessonId,
        title,
        timeLimitSeconds: timeLimitSeconds || 600,
        passPercentage: passPercentage || 60,
        questions: questions || [],
      },
    });
    sendSuccess(res, quiz, 201);
  } catch (err) {
    next(err);
  }
});

// PUT /api/v1/admin/quizzes/:id — Update quiz
adminRoutes.put('/quizzes/:id', async (req, res, next) => {
  try {
    const { title, timeLimitSeconds, passPercentage, questions } = req.body;
    const quiz = await prisma.quiz.update({
      where: { id: req.params.id },
      data: {
        ...(title !== undefined && { title }),
        ...(timeLimitSeconds !== undefined && { timeLimitSeconds }),
        ...(passPercentage !== undefined && { passPercentage }),
        ...(questions !== undefined && { questions }),
      },
    });
    sendSuccess(res, quiz);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/v1/admin/quizzes/:id — Delete quiz
adminRoutes.delete('/quizzes/:id', async (req, res, next) => {
  try {
    await prisma.quiz.delete({ where: { id: req.params.id } });
    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
});

// ═══════════════════════════════════════════════════════════════
// USERS
// ═══════════════════════════════════════════════════════════════

// GET /api/v1/admin/users — List all users
adminRoutes.get('/users', async (req, res, next) => {
  try {
    const role = req.query.role as string | undefined;
    const search = req.query.search as string | undefined;

    const users = await prisma.user.findMany({
      where: {
        ...(role && { role: role as 'STUDENT' | 'TEACHER' | 'ADMIN' }),
        ...(search && {
          OR: [
            { firstName: { contains: search, mode: 'insensitive' as const } },
            { lastName: { contains: search, mode: 'insensitive' as const } },
            { phone: { contains: search } },
          ],
        }),
      },
      select: {
        id: true,
        phone: true,
        firstName: true,
        lastName: true,
        role: true,
        grade: true,
        preferredLanguage: true,
        isActive: true,
        createdAt: true,
        _count: { select: { progress: true, quizAttempts: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    sendSuccess(res, users);
  } catch (err) {
    next(err);
  }
});

// PUT /api/v1/admin/users/:id — Update user
adminRoutes.put('/users/:id', async (req, res, next) => {
  try {
    const { role, grade, isActive, firstName, lastName, preferredLanguage } = req.body;
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: {
        ...(role !== undefined && { role }),
        ...(grade !== undefined && { grade }),
        ...(isActive !== undefined && { isActive }),
        ...(firstName !== undefined && { firstName }),
        ...(lastName !== undefined && { lastName }),
        ...(preferredLanguage !== undefined && { preferredLanguage }),
      },
    });
    sendSuccess(res, user);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/v1/admin/users/:id — Delete user
adminRoutes.delete('/users/:id', async (req, res, next) => {
  try {
    await prisma.user.delete({ where: { id: req.params.id } });
    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
});

// ═══════════════════════════════════════════════════════════════
// LESSONS LIST (for quiz assignment dropdowns)
// ═══════════════════════════════════════════════════════════════

// GET /api/v1/admin/lessons — List all lessons (for dropdowns)
adminRoutes.get('/lessons', async (_req, res, next) => {
  try {
    const lessons = await prisma.lesson.findMany({
      select: {
        id: true,
        title: true,
        mediaType: true,
        status: true,
        chapter: {
          select: {
            title: true,
            course: { select: { title: true, subject: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    sendSuccess(res, lessons);
  } catch (err) {
    next(err);
  }
});

// ═══════════════════════════════════════════════════════════════
// SUBJECTS
// ═══════════════════════════════════════════════════════════════

// GET /api/v1/admin/subjects — List all subjects
adminRoutes.get('/subjects', async (_req, res, next) => {
  try {
    const subjects = await prisma.subject.findMany({
      orderBy: { name: 'asc' },
    });
    sendSuccess(res, subjects);
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/admin/subjects — Create subject
adminRoutes.post('/subjects', async (req, res, next) => {
  try {
    const { name, icon, color } = req.body;
    const subject = await prisma.subject.create({
      data: { name, icon: icon || 'BookOpen', color: color || 'jade' },
    });
    sendSuccess(res, subject, 201);
  } catch (err) {
    next(err);
  }
});

// PUT /api/v1/admin/subjects/:id — Update subject
adminRoutes.put('/subjects/:id', async (req, res, next) => {
  try {
    const { name, icon, color } = req.body;
    const subject = await prisma.subject.update({
      where: { id: req.params.id },
      data: {
        ...(name !== undefined && { name }),
        ...(icon !== undefined && { icon }),
        ...(color !== undefined && { color }),
      },
    });
    sendSuccess(res, subject);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/v1/admin/subjects/:id — Delete subject
adminRoutes.delete('/subjects/:id', async (req, res, next) => {
  try {
    await prisma.subject.delete({ where: { id: req.params.id } });
    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
});
