import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { sendSuccess, sendError } from '../../lib/response.js';
import { prisma } from '../../lib/prisma.js';

export const analyticsRoutes = Router();

// GET /api/v1/admin/analytics — Platform-wide analytics
analyticsRoutes.get('/', authenticate, async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      return sendError(res, 'FORBIDDEN', 'Admin access required', 403);
    }

    const now = new Date();

    // ── Daily Active Users (last 30 days) ─────────────────
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const progressRecords = await prisma.progress.findMany({
      where: { localUpdatedAt: { gte: thirtyDaysAgo } },
      select: { userId: true, localUpdatedAt: true },
    });

    const quizRecords = await prisma.quizAttempt.findMany({
      where: { submittedAt: { gte: thirtyDaysAgo } },
      select: { userId: true, submittedAt: true },
    });

    // Build DAU map
    const dauMap = new Map<string, Set<string>>();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      dauMap.set(d.toISOString().split('T')[0]!, new Set());
    }

    for (const p of progressRecords) {
      const dateStr = p.localUpdatedAt.toISOString().split('T')[0]!;
      dauMap.get(dateStr)?.add(p.userId);
    }
    for (const q of quizRecords) {
      const dateStr = q.submittedAt.toISOString().split('T')[0]!;
      dauMap.get(dateStr)?.add(q.userId);
    }

    const dailyActiveUsers = Array.from(dauMap.entries()).map(([date, users]) => ({
      date,
      users: users.size,
    }));

    // ── Lessons played per day (last 30 days) ─────────────
    const lessonsByDay = new Map<string, number>();
    for (const [date] of dauMap.entries()) {
      lessonsByDay.set(date, 0);
    }
    for (const p of progressRecords) {
      const dateStr = p.localUpdatedAt.toISOString().split('T')[0]!;
      const current = lessonsByDay.get(dateStr);
      if (current !== undefined) lessonsByDay.set(dateStr, current + 1);
    }

    const lessonsPerDay = Array.from(lessonsByDay.entries()).map(([date, count]) => ({
      date,
      lessons: count,
    }));

    // ── Top courses by student count ──────────────────────
    const courses = await prisma.course.findMany({
      where: { status: 'PUBLISHED' },
      include: {
        chapters: {
          include: { lessons: { select: { id: true } } },
        },
      },
    });

    const allProgress = await prisma.progress.findMany({
      select: { userId: true, lessonId: true },
    });

    const topCourses = courses.map((course) => {
      const lessonIds = course.chapters.flatMap((ch) => ch.lessons.map((l) => l.id));
      const studentIds = new Set(
        allProgress.filter((p) => lessonIds.includes(p.lessonId)).map((p) => p.userId)
      );
      return {
        id: course.id,
        title: course.title,
        subject: course.subject,
        grade: course.grade,
        students: studentIds.size,
        totalLessons: lessonIds.length,
      };
    }).sort((a, b) => b.students - a.students).slice(0, 10);

    // ── Top quizzes by avg score ──────────────────────────
    const quizzes = await prisma.quiz.findMany({
      include: {
        attempts: { select: { scorePercentage: true } },
        lesson: {
          select: {
            title: true,
            chapter: { select: { course: { select: { subject: true } } } },
          },
        },
      },
    });

    const topQuizzes = quizzes
      .filter((q) => q.attempts.length > 0)
      .map((q) => ({
        id: q.id,
        title: q.title,
        subject: q.lesson.chapter.course.subject,
        lessonTitle: q.lesson.title,
        avgScore: Math.round(
          q.attempts.reduce((acc, a) => acc + a.scorePercentage, 0) / q.attempts.length
        ),
        totalAttempts: q.attempts.length,
      }))
      .sort((a, b) => b.totalAttempts - a.totalAttempts)
      .slice(0, 10);

    // ── Overall stats ────────────────────────────────────
    const [totalStudents, totalLessons, totalQuizAttempts] = await Promise.all([
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.lesson.count({ where: { status: 'PUBLISHED' } }),
      prisma.quizAttempt.count(),
    ]);

    sendSuccess(res, {
      dailyActiveUsers,
      lessonsPerDay,
      topCourses,
      topQuizzes,
      overview: {
        totalStudents,
        totalLessons,
        totalQuizAttempts,
        avgDAU: Math.round(dailyActiveUsers.reduce((a, d) => a + d.users, 0) / 30),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/admin/analytics/export — CSV export
analyticsRoutes.get('/export', authenticate, async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      return sendError(res, 'FORBIDDEN', 'Admin access required', 403);
    }

    const progress = await prisma.progress.findMany({
      include: {
        user: { select: { firstName: true, lastName: true, phone: true, grade: true } },
        lesson: {
          select: {
            title: true,
            mediaType: true,
            chapter: {
              select: {
                title: true,
                course: { select: { subject: true, title: true, grade: true } },
              },
            },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="vidyapath-progress-${new Date().toISOString().split('T')[0]}.csv"`);

    // Header
    res.write('Student Name,Phone,Student Grade,Subject,Course,Chapter,Lesson,Type,Progress %,Completed,Last Updated\n');

    for (const p of progress) {
      const row = [
        `"${p.user.firstName} ${p.user.lastName}"`,
        p.user.phone,
        p.user.grade || 'N/A',
        p.lesson.chapter.course.subject,
        `"${p.lesson.chapter.course.title}"`,
        `"${p.lesson.chapter.title}"`,
        `"${p.lesson.title}"`,
        p.lesson.mediaType,
        p.percentage,
        p.completedAt ? 'Yes' : 'No',
        p.updatedAt.toISOString(),
      ].join(',');
      res.write(row + '\n');
    }

    res.end();
  } catch (err) {
    next(err);
  }
});
