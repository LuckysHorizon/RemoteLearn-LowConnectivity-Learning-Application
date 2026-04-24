import { Router } from 'express';
import { AuthController } from './auth.controller.js';
import { validate } from '../../middleware/validate.js';
import { authenticate } from '../../middleware/auth.js';
import { registerSchema, verifyOtpSchema, loginSchema } from './auth.schemas.js';
import { sendSuccess, sendError } from '../../lib/response.js';
import { prisma } from '../../lib/prisma.js';

export const authRoutes = Router();

authRoutes.post('/register', validate(registerSchema), AuthController.register);
authRoutes.post('/send-otp', validate(loginSchema), AuthController.sendOtp);
authRoutes.post('/verify-otp', validate(verifyOtpSchema), AuthController.verifyOtp);
authRoutes.post('/refresh', AuthController.refresh);
authRoutes.post('/logout', AuthController.logout);
authRoutes.get('/me', authenticate, AuthController.me);

// PUT /auth/me — Update profile
authRoutes.put('/me', authenticate, async (req, res, next) => {
  try {
    if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);

    const { firstName, lastName, preferredLanguage, aiLanguage, grade } = req.body;
    const updates: Record<string, string> = {};

    if (firstName) updates.firstName = firstName;
    if (lastName) updates.lastName = lastName;
    if (preferredLanguage) updates.preferredLanguage = preferredLanguage;
    if (aiLanguage) updates.aiLanguage = aiLanguage;
    if (grade) updates.grade = grade;

    const user = await prisma.user.update({
      where: { id: req.user.sub },
      data: updates,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        grade: true,
        preferredLanguage: true,
        aiLanguage: true,
        isActive: true,
      },
    });

    sendSuccess(res, user);
  } catch (err) {
    next(err);
  }
});
