import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';

import { errorHandler } from './middleware/errorHandler.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { contentRoutes } from './modules/content/content.routes.js';
import { progressRoutes } from './modules/progress/progress.routes.js';
import { dashboardRoutes } from './modules/dashboard/dashboard.routes.js';
import { quizRoutes } from './modules/quiz/quiz.routes.js';
import { adminAuthRoutes } from './modules/auth/admin-auth.routes.js';
import { adminRoutes } from './modules/admin/admin.routes.js';
import { configRoutes } from './modules/config/config.routes.js';
import { aiRoutes } from './modules/ai/ai.routes.js';
import { analyticsRoutes } from './modules/admin/analytics.routes.js';
import { pushRoutes } from './modules/push/push.routes.js';


const app = express();

// ── Security ──────────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: false, // Handled by Cloudflare in production
}));

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// ── Rate Limiting ─────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// ── Body Parsing ──────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ── Health Check ──────────────────────────────────────────────
app.get('/api/v1/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
    },
    error: null,
  });
});

// ── Routes ────────────────────────────────────────────────────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/content', contentRoutes);
app.use('/api/v1/progress', progressRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/quiz', quizRoutes);
app.use('/api/v1/auth/admin', adminAuthRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/config', configRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/admin/analytics', analyticsRoutes);
app.use('/api/v1/push', pushRoutes);

// ── Error Handler ─────────────────────────────────────────────
app.use(errorHandler);

export default app;
