import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { sendSuccess, sendError } from '../../lib/response.js';
import { prisma } from '../../lib/prisma.js';

export const dashboardRoutes = Router();

// GET /api/v1/dashboard/student — Student dashboard data
dashboardRoutes.get('/student', authenticate, async (req, res, next) => {
  try {
    if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);

    const userId = req.user.sub;

    // ── Fetch courses the student can access ──────────────
    const courses = await prisma.course.findMany({
      where: {
        status: 'PUBLISHED',
        ...(req.user.grade ? { grade: req.user.grade } : {}),
      },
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
      orderBy: { subject: 'asc' },
    });

    // ── Fetch user's progress ─────────────────────────────
    const allProgress = await prisma.progress.findMany({
      where: { userId },
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            chapterId: true,
            durationSeconds: true,
            chapter: {
              select: {
                courseId: true,
                course: { select: { subject: true } },
              },
            },
          },
        },
      },
    });

    // ── Quiz stats ────────────────────────────────────────
    const quizAttempts = await prisma.quizAttempt.findMany({
      where: { userId },
      select: { scorePercentage: true, timeTakenSeconds: true, submittedAt: true },
      orderBy: { submittedAt: 'desc' },
    });

    // ── Calculate KPIs ────────────────────────────────────
    const totalLessonsCompleted = allProgress.filter((p) => p.percentage >= 100).length;
    const totalHoursLearned = Math.round(
      allProgress.reduce((acc, p) => acc + p.positionSeconds, 0) / 3600
    );
    const avgQuizScore =
      quizAttempts.length > 0
        ? Math.round(quizAttempts.reduce((acc, q) => acc + q.scorePercentage, 0) / quizAttempts.length)
        : 0;

    // ── Per-subject progress ──────────────────────────────
    const subjectProgress = courses.map((course) => {
      const totalLessons = course.chapters.reduce((acc, ch) => acc + ch.lessons.length, 0);
      const lessonIds = course.chapters.flatMap((ch) => ch.lessons.map((l) => l.id));
      const courseProgress = allProgress.filter((p) => lessonIds.includes(p.lessonId));
      const completedLessons = courseProgress.filter((p) => p.percentage >= 100).length;
      const avgPercentage =
        courseProgress.length > 0
          ? Math.round(courseProgress.reduce((acc, p) => acc + p.percentage, 0) / totalLessons)
          : 0;

      return {
        courseId: course.id,
        subject: course.subject,
        title: course.title,
        totalLessons,
        completedLessons,
        progressPercentage: Math.min(avgPercentage, 100),
        totalChapters: course.chapters.length,
      };
    });

    // ── Continue learning (last incomplete lesson) ────────
    const inProgressLessons = allProgress
      .filter((p) => p.percentage > 0 && p.percentage < 100)
      .sort((a, b) => b.localUpdatedAt.getTime() - a.localUpdatedAt.getTime());

    let continueLesson = null;
    if (inProgressLessons.length > 0) {
      const lastProgress = inProgressLessons[0]!;
      const fullLesson = await prisma.lesson.findUnique({
        where: { id: lastProgress.lessonId },
        include: {
          chapter: {
            include: {
              course: { select: { subject: true, title: true } },
              lessons: { select: { id: true }, orderBy: { sequenceOrder: 'asc' } },
            },
          },
        },
      });

      if (fullLesson) {
        const lessonIndex = fullLesson.chapter.lessons.findIndex((l) => l.id === fullLesson.id);
        continueLesson = {
          lessonId: fullLesson.id,
          title: fullLesson.title,
          subject: fullLesson.chapter.course.subject,
          chapterTitle: fullLesson.chapter.title,
          grade: req.user.grade || '',
          lessonNumber: lessonIndex + 1,
          totalLessonsInChapter: fullLesson.chapter.lessons.length,
          percentage: lastProgress.percentage,
          positionSeconds: lastProgress.positionSeconds,
          durationSeconds: fullLesson.durationSeconds,
          remainingMinutes: Math.ceil(
            ((fullLesson.durationSeconds - lastProgress.positionSeconds) / 60)
          ),
        };
      }
    }

    sendSuccess(res, {
      kpi: {
        hoursLearned: totalHoursLearned,
        lessonsCompleted: totalLessonsCompleted,
        avgQuizScore: avgQuizScore > 0 ? `${avgQuizScore}%` : '—',
        totalQuizzesTaken: quizAttempts.length,
      },
      continueLesson,
      subjects: subjectProgress,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/dashboard/admin — Admin overview stats
dashboardRoutes.get('/admin', authenticate, async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      return sendError(res, 'FORBIDDEN', 'Admin access required', 403);
    }

    const [
      totalStudents,
      totalTeachers,
      publishedLessons,
      draftLessons,
      totalCourses,
      totalQuizAttempts,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.user.count({ where: { role: 'TEACHER' } }),
      prisma.lesson.count({ where: { status: 'PUBLISHED' } }),
      prisma.lesson.count({ where: { status: 'DRAFT' } }),
      prisma.course.count(),
      prisma.quizAttempt.count(),
    ]);

    // Average quiz score across all students
    const avgScoreResult = await prisma.quizAttempt.aggregate({
      _avg: { scorePercentage: true },
    });

    // Total storage used
    const storageResult = await prisma.lesson.aggregate({
      _sum: { fileSizeBytes: true },
    });
    const totalStorageBytes = Number(storageResult._sum.fileSizeBytes || 0);
    const totalStorageGB = (totalStorageBytes / (1024 * 1024 * 1024)).toFixed(1);

    // Recent content uploads
    const recentContent = await prisma.lesson.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        chapter: {
          include: {
            course: { select: { subject: true, grade: true } },
          },
        },
      },
    });

    const contentRows = recentContent.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      subject: lesson.chapter.course.subject,
      grade: lesson.chapter.course.grade,
      type: lesson.mediaType,
      status: lesson.status,
      sizeBytes: Number(lesson.fileSizeBytes),
      sizeFormatted: formatBytes(Number(lesson.fileSizeBytes)),
      createdAt: lesson.createdAt.toISOString(),
    }));

    sendSuccess(res, {
      kpi: {
        totalStudents,
        totalTeachers,
        publishedLessons,
        draftLessons,
        totalCourses,
        totalQuizAttempts,
        avgQuizScore: avgScoreResult._avg.scorePercentage
          ? `${Math.round(avgScoreResult._avg.scorePercentage)}%`
          : '—',
        totalStorage: `${totalStorageGB} GB`,
      },
      recentContent: contentRows,
    });
  } catch (err) {
    next(err);
  }
});

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}
