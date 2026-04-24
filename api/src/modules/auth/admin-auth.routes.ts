import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../../lib/prisma.js';
import { sendSuccess, sendError } from '../../lib/response.js';

export const adminAuthRoutes = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'vidyapath-dev-secret-key';

// POST /api/v1/auth/admin/login — Admin login with env credentials
adminAuthRoutes.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      return sendError(res, 'CONFIG_ERROR', 'Admin credentials not configured', 500);
    }

    if (email !== adminEmail || password !== adminPassword) {
      return sendError(res, 'INVALID_CREDENTIALS', 'Invalid email or password', 401);
    }

    // Upsert admin user in DB so JWT sub references a real user
    let adminUser = await prisma.user.findFirst({
      where: { role: 'ADMIN' },
    });

    if (!adminUser) {
      adminUser = await prisma.user.create({
        data: {
          phone: '+910000000000',
          firstName: 'Admin',
          lastName: 'Vidyapath',
          role: 'ADMIN',
          preferredLanguage: 'en',
        },
      });
    }

    const accessToken = jwt.sign(
      {
        sub: adminUser.id,
        role: adminUser.role,
        grade: adminUser.grade,
        lang: adminUser.preferredLanguage,
      },
      JWT_SECRET,
      { expiresIn: '4h' }
    );

    const refreshToken = jwt.sign(
      { sub: adminUser.id, type: 'refresh' },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    sendSuccess(res, {
      user: {
        id: adminUser.id,
        phone: adminUser.phone,
        firstName: adminUser.firstName,
        lastName: adminUser.lastName,
        role: adminUser.role,
        grade: adminUser.grade,
        preferredLanguage: adminUser.preferredLanguage,
      },
      accessToken,
    });
  } catch (err) {
    next(err);
  }
});
