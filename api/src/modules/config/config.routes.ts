import { Router } from 'express';
import { sendSuccess } from '../../lib/response.js';
import { prisma } from '../../lib/prisma.js';

export const configRoutes = Router();

// GET /api/v1/config/subjects — Public: all subjects (for student filter pills)
configRoutes.get('/subjects', async (_req, res, next) => {
  try {
    let subjects = await prisma.subject.findMany({ orderBy: { name: 'asc' } });

    // Auto-seed defaults if table is empty
    if (subjects.length === 0) {
      const defaults = [
        { name: 'Science', icon: 'FlaskConical', color: 'jade' },
        { name: 'Mathematics', icon: 'Calculator', color: 'amber' },
        { name: 'Hindi', icon: 'BookOpen', color: 'blue' },
        { name: 'Social Studies', icon: 'Globe', color: 'red' },
        { name: 'English', icon: 'Languages', color: 'purple' },
      ];
      for (const d of defaults) {
        await prisma.subject.create({ data: d });
      }
      subjects = await prisma.subject.findMany({ orderBy: { name: 'asc' } });
    }

    sendSuccess(res, subjects);
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/config/grades — Public: all distinct grades from courses
configRoutes.get('/grades', async (_req, res, next) => {
  try {
    const courses = await prisma.course.findMany({
      select: { grade: true },
      distinct: ['grade'],
      orderBy: { grade: 'asc' },
    });
    const grades = courses.map((c) => c.grade);
    sendSuccess(res, grades);
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/config/quizzes — Public: list all available quizzes with lesson info
configRoutes.get('/quizzes', async (_req, res, next) => {
  try {
    const quizzes = await prisma.quiz.findMany({
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            chapter: {
              select: {
                title: true,
                course: { select: { title: true, subject: true, grade: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    sendSuccess(res, quizzes);
  } catch (err) {
    next(err);
  }
});
