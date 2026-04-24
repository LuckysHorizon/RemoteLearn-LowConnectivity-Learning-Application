import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { sendSuccess, sendError } from '../../lib/response.js';
import { prisma } from '../../lib/prisma.js';

export const progressRoutes = Router();

// GET /api/v1/progress — Get all progress for current user
progressRoutes.get('/', authenticate, async (req, res, next) => {
  try {
    if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);

    const progress = await prisma.progress.findMany({
      where: { userId: req.user.sub },
      orderBy: { updatedAt: 'desc' },
    });
    sendSuccess(res, progress);
  } catch (err) {
    next(err);
  }
});

// PUT /api/v1/progress/:lessonId — Upsert progress (delta sync)
progressRoutes.put('/:lessonId', authenticate, async (req, res, next) => {
  try {
    if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);

    const { percentage, positionSeconds, localUpdatedAt } = req.body;

    const progress = await prisma.progress.upsert({
      where: {
        userId_lessonId: {
          userId: req.user.sub,
          lessonId: req.params.lessonId as string,
        },
      },
      update: {
        percentage,
        positionSeconds,
        localUpdatedAt: new Date(localUpdatedAt),
        serverSyncedAt: new Date(),
        completedAt: percentage >= 100 ? new Date() : null,
      },
      create: {
        userId: req.user.sub,
        lessonId: req.params.lessonId as string,
        percentage,
        positionSeconds,
        localUpdatedAt: new Date(localUpdatedAt),
      },
    });

    sendSuccess(res, progress);
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/progress/analytics — Student progress analytics
progressRoutes.get('/analytics', authenticate, async (req, res, next) => {
  try {
    if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);

    const userId = req.user.sub;

    // ── All progress records ────────────────────────────
    const allProgress = await prisma.progress.findMany({
      where: { userId },
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            durationSeconds: true,
            chapter: {
              select: {
                courseId: true,
                course: { select: { subject: true, title: true } },
              },
            },
          },
        },
      },
    });

    // ── Quiz attempts ───────────────────────────────────
    const quizAttempts = await prisma.quizAttempt.findMany({
      where: { userId },
      select: {
        scorePercentage: true,
        timeTakenSeconds: true,
        submittedAt: true,
        quiz: { select: { title: true } },
      },
      orderBy: { submittedAt: 'desc' },
    });

    // ── Weekly activity (last 7 days) ───────────────────
    const now = new Date();
    const weeklyActivity = [];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const activeDates = new Set<string>();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0]!;

      // Find progress records updated on this day
      const dayProgress = allProgress.filter((p) => {
        const pDate = p.localUpdatedAt.toISOString().split('T')[0];
        return pDate === dateStr;
      });

      const hoursStudied = dayProgress.reduce((acc, p) => acc + p.positionSeconds, 0) / 3600;

      if (hoursStudied > 0) activeDates.add(dateStr);

      weeklyActivity.push({
        day: dayNames[date.getDay()]!,
        date: dateStr,
        hours: Math.round(hoursStudied * 10) / 10,
      });
    }

    // ── Streak calculation ──────────────────────────────
    let streak = 0;
    for (let i = 0; i < 365; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0]!;

      const hadActivity = allProgress.some((p) => {
        return p.localUpdatedAt.toISOString().split('T')[0] === dateStr;
      }) || quizAttempts.some((q) => {
        return q.submittedAt.toISOString().split('T')[0] === dateStr;
      });

      if (hadActivity) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }

    // ── Subject completion ──────────────────────────────
    const courses = await prisma.course.findMany({
      where: { status: 'PUBLISHED' },
      include: {
        chapters: {
          include: {
            lessons: {
              where: { status: 'PUBLISHED' },
              select: { id: true },
            },
          },
        },
      },
    });

    const subjectCompletion = courses.map((course) => {
      const allLessonIds = course.chapters.flatMap((ch) => ch.lessons.map((l) => l.id));
      const completed = allProgress.filter(
        (p) => allLessonIds.includes(p.lessonId) && p.percentage >= 100
      ).length;

      return {
        subject: course.subject,
        courseTitle: course.title,
        totalLessons: allLessonIds.length,
        completedLessons: completed,
        percentage: allLessonIds.length > 0 ? Math.round((completed / allLessonIds.length) * 100) : 0,
      };
    });

    // ── KPIs ────────────────────────────────────────────
    const totalHoursLearned = Math.round(
      allProgress.reduce((acc, p) => acc + p.positionSeconds, 0) / 3600 * 10
    ) / 10;
    const lessonsCompleted = allProgress.filter((p) => p.percentage >= 100).length;
    const totalLessonsStarted = allProgress.filter((p) => p.percentage > 0).length;
    const avgQuizScore = quizAttempts.length > 0
      ? Math.round(quizAttempts.reduce((acc, q) => acc + q.scorePercentage, 0) / quizAttempts.length)
      : 0;

    // ── Achievements ────────────────────────────────────
    const achievements = [];
    if (lessonsCompleted >= 1) achievements.push({ id: 'first_lesson', title: 'First Lesson', description: 'Completed your first lesson', icon: 'BookOpen', earned: true });
    if (streak >= 5) achievements.push({ id: 'streak_5', title: '5-Day Streak', description: 'Active for 5 consecutive days', icon: 'Flame', earned: true });
    if (quizAttempts.length >= 1) achievements.push({ id: 'quiz_taker', title: 'Quiz Taker', description: 'Completed your first quiz', icon: 'CheckSquare', earned: true });
    if (quizAttempts.some((q) => q.scorePercentage === 100)) achievements.push({ id: 'perfect_score', title: 'Perfect Score', description: 'Scored 100% on a quiz', icon: 'Star', earned: true });
    if (lessonsCompleted >= 10) achievements.push({ id: 'dedicated', title: 'Dedicated Learner', description: 'Completed 10 lessons', icon: 'Award', earned: true });
    if (totalHoursLearned >= 10) achievements.push({ id: 'marathoner', title: 'Study Marathoner', description: '10+ hours of learning', icon: 'Timer', earned: true });

    // Add locked achievements
    if (lessonsCompleted < 1) achievements.push({ id: 'first_lesson', title: 'First Lesson', description: 'Complete your first lesson', icon: 'BookOpen', earned: false });
    if (streak < 5) achievements.push({ id: 'streak_5', title: '5-Day Streak', description: 'Be active for 5 consecutive days', icon: 'Flame', earned: false });
    if (quizAttempts.length < 1) achievements.push({ id: 'quiz_taker', title: 'Quiz Taker', description: 'Complete your first quiz', icon: 'CheckSquare', earned: false });

    sendSuccess(res, {
      weeklyActivity,
      subjectCompletion,
      quizPerformance: {
        avgScore: avgQuizScore,
        totalAttempts: quizAttempts.length,
        recentAttempts: quizAttempts.slice(0, 5).map((q) => ({
          quizTitle: q.quiz.title,
          score: q.scorePercentage,
          timeTaken: q.timeTakenSeconds,
          date: q.submittedAt.toISOString(),
        })),
      },
      kpi: {
        hoursLearned: totalHoursLearned,
        lessonsCompleted,
        lessonsStarted: totalLessonsStarted,
        streak,
      },
      achievements,
    });
  } catch (err) {
    next(err);
  }
});
