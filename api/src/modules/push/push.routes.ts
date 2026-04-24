import { Router } from 'express';
import webpush from 'web-push';
import { Prisma } from '@prisma/client';
import { authenticate } from '../../middleware/auth.js';
import { sendSuccess, sendError } from '../../lib/response.js';
import { prisma } from '../../lib/prisma.js';

export const pushRoutes = Router();

// Configure web-push with VAPID keys
const VAPID_PUBLIC = process.env.VAPID_PUBLIC_KEY || '';
const VAPID_PRIVATE = process.env.VAPID_PRIVATE_KEY || '';
const VAPID_EMAIL = process.env.VAPID_EMAIL || 'mailto:admin@vidyapath.in';

if (VAPID_PUBLIC && VAPID_PRIVATE) {
  webpush.setVapidDetails(VAPID_EMAIL, VAPID_PUBLIC, VAPID_PRIVATE);
}

// POST /api/v1/push/subscribe — Register push subscription
pushRoutes.post('/subscribe', authenticate, async (req, res, next) => {
  try {
    if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);

    const { subscription } = req.body;
    if (!subscription || !subscription.endpoint) {
      return sendError(res, 'VALIDATION_ERROR', 'Push subscription data is required', 400);
    }

    await prisma.user.update({
      where: { id: req.user.sub },
      data: { pushSubscription: subscription as Prisma.InputJsonValue },
    });

    sendSuccess(res, { subscribed: true });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/v1/push/subscribe — Unsubscribe
pushRoutes.delete('/subscribe', authenticate, async (req, res, next) => {
  try {
    if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);

    await prisma.user.update({
      where: { id: req.user.sub },
      data: { pushSubscription: Prisma.JsonNull },
    });

    sendSuccess(res, { unsubscribed: true });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/push/vapid — Get VAPID public key
pushRoutes.get('/vapid', (_req, res) => {
  sendSuccess(res, { publicKey: VAPID_PUBLIC });
});

// POST /api/v1/push/admin/send — Send push notification (admin only)
pushRoutes.post('/admin/send', authenticate, async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      return sendError(res, 'FORBIDDEN', 'Admin access required', 403);
    }

    const { title, body, targetGrade, targetAll } = req.body;

    if (!title || !body) {
      return sendError(res, 'VALIDATION_ERROR', 'Title and body are required', 400);
    }

    // Build Prisma where clause
    const where: Prisma.UserWhereInput = {
      pushSubscription: { not: Prisma.JsonNull },
      role: 'STUDENT',
    };
    if (!targetAll && targetGrade) {
      where.grade = targetGrade;
    }

    const users = await prisma.user.findMany({
      where,
      select: { id: true, pushSubscription: true },
    });

    const payload = JSON.stringify({
      title,
      body,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      data: { url: '/dashboard' },
    });

    let successCount = 0;
    let failCount = 0;

    for (const user of users) {
      if (user.pushSubscription) {
        try {
          await webpush.sendNotification(
            user.pushSubscription as unknown as webpush.PushSubscription,
            payload
          );
          successCount++;
        } catch (err) {
          failCount++;
          // Remove invalid subscriptions
          if ((err as { statusCode?: number }).statusCode === 410) {
            await prisma.user.update({
              where: { id: user.id },
              data: { pushSubscription: Prisma.JsonNull },
            });
          }
        }
      }
    }

    sendSuccess(res, {
      sent: successCount,
      failed: failCount,
      total: users.length,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/push/admin/stats — Push notification stats
pushRoutes.get('/admin/stats', authenticate, async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      return sendError(res, 'FORBIDDEN', 'Admin access required', 403);
    }

    const totalSubscribers = await prisma.user.count({
      where: {
        pushSubscription: { not: Prisma.JsonNull },
        role: 'STUDENT',
      },
    });

    const totalStudents = await prisma.user.count({
      where: { role: 'STUDENT' },
    });

    sendSuccess(res, {
      totalSubscribers,
      totalStudents,
      subscriptionRate: totalStudents > 0
        ? Math.round((totalSubscribers / totalStudents) * 100)
        : 0,
    });
  } catch (err) {
    next(err);
  }
});
