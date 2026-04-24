import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { sendSuccess, sendError } from '../../lib/response.js';
import { prisma } from '../../lib/prisma.js';

export const quizRoutes = Router();

// GET /api/v1/quiz/:quizId — Get quiz with questions
quizRoutes.get('/:quizId', authenticate, async (req, res, next) => {
  try {
    const quiz = await prisma.quiz.findUnique({
      where: { id: req.params.quizId as string },
      include: {
        lesson: {
          select: { id: true, title: true, chapter: { select: { title: true, course: { select: { subject: true, grade: true } } } } },
        },
      },
    });

    if (!quiz) {
      return sendError(res, 'NOT_FOUND', 'Quiz not found', 404);
    }

    sendSuccess(res, quiz);
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/quiz/:quizId/attempt — Submit quiz attempt
quizRoutes.post('/:quizId/attempt', authenticate, async (req, res, next) => {
  try {
    if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);

    const quiz = await prisma.quiz.findUnique({
      where: { id: req.params.quizId as string },
    });

    if (!quiz) {
      return sendError(res, 'NOT_FOUND', 'Quiz not found', 404);
    }

    const { answers, timeTakenSeconds } = req.body;
    const questions = quiz.questions as Array<{
      id: string;
      question: string;
      options: { id: string; text: string }[];
      correctOptionId: string;
      explanation?: string;
    }>;

    // Score the quiz server-side
    let correctCount = 0;
    const scoredAnswers = (answers as Array<{ questionId: string; selectedOptionId: string }>).map((a) => {
      const question = questions.find((q) => q.id === a.questionId);
      const isCorrect = question?.correctOptionId === a.selectedOptionId;
      if (isCorrect) correctCount++;
      return {
        questionId: a.questionId,
        selectedOptionId: a.selectedOptionId,
        isCorrect,
      };
    });

    const scorePercentage = questions.length > 0
      ? Math.round((correctCount / questions.length) * 100)
      : 0;

    const attempt = await prisma.quizAttempt.create({
      data: {
        userId: req.user.sub,
        quizId: quiz.id,
        scorePercentage,
        answers: scoredAnswers,
        timeTakenSeconds: timeTakenSeconds || 0,
      },
    });

    sendSuccess(res, {
      ...attempt,
      correctCount,
      totalQuestions: questions.length,
      questions, // Return full questions with correct answers for the results screen
    }, 201);
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/quiz/:quizId/attempts — User's past attempts
quizRoutes.get('/:quizId/attempts', authenticate, async (req, res, next) => {
  try {
    if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);

    const attempts = await prisma.quizAttempt.findMany({
      where: {
        quizId: req.params.quizId as string,
        userId: req.user.sub,
      },
      orderBy: { submittedAt: 'desc' },
    });

    sendSuccess(res, attempts);
  } catch (err) {
    next(err);
  }
});
