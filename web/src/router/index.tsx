import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { ProtectedRoute, AdminRoute } from './guards';

import { lazy } from 'react';

// ── Public Pages ──────────────────────────────────────────────
const LandingPage = lazy(() => import('@/features/landing/pages/LandingPage').then(module => ({ default: module.LandingPage })));
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { OTPVerifyPage } from '@/features/auth/pages/OTPVerifyPage';

// ── Student Pages ─────────────────────────────────────────────
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage';
import { CourseCatalogPage } from '@/features/courses/pages/CourseCatalogPage';
import { CourseDetailPage } from '@/features/courses/pages/CourseDetailPage';
import { LessonViewerPage } from '@/features/lessons/pages/LessonViewerPage';
import { QuizPage } from '@/features/quiz/pages/QuizPage';
import { QuizResultsPage } from '@/features/quiz/pages/QuizResultsPage';
import { AllQuizzesPage } from '@/features/quiz/pages/AllQuizzesPage';
import { ProgressPage } from '@/features/progress/pages/ProgressPage';
import { DownloadsPage } from '@/features/downloads/pages/DownloadsPage';
import { SettingsPage } from '@/features/settings/pages/SettingsPage';
import { AiTutorPage } from '@/features/ai/pages/AiTutorPage';
import { PlaceholderPage } from '@/features/common/PlaceholderPage';

// ── Admin Pages ───────────────────────────────────────────────
import { AdminLoginPage } from '@/features/admin/pages/AdminLoginPage';
import { AdminDashboard } from '@/features/admin/pages/AdminDashboard';
import { ContentManagement } from '@/features/admin/pages/ContentManagement';
import { UploadContent } from '@/features/admin/pages/UploadContent';
import { QuizManagement } from '@/features/admin/pages/QuizManagement';
import { SubjectManagement } from '@/features/admin/pages/SubjectManagement';
import { UserManagement } from '@/features/admin/pages/UserManagement';
import { AnalyticsDashboard } from '@/features/admin/pages/AnalyticsDashboard';
import { NotificationsPage } from '@/features/admin/pages/NotificationsPage';

export const router = createBrowserRouter([
  // Public Routes
  { path: '/', element: <LandingPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/verify-otp', element: <OTPVerifyPage /> },
  { path: '/admin/login', element: <AdminLoginPage /> },

  // Student Routes (Protected)
  {
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: '/dashboard', element: <DashboardPage /> },
      { path: '/courses', element: <CourseCatalogPage /> },
      { path: '/courses/:courseId', element: <CourseDetailPage /> },
      { path: '/lesson/:lessonId', element: <LessonViewerPage /> },
      { path: '/quiz/:quizId', element: <QuizPage /> },
      { path: '/quiz/:quizId/results', element: <QuizResultsPage /> },
      { path: '/quizzes', element: <AllQuizzesPage /> },
      { path: '/ai-tutor', element: <AiTutorPage /> },
      { path: '/downloads', element: <DownloadsPage /> },
      { path: '/progress', element: <ProgressPage /> },
      { path: '/settings', element: <SettingsPage /> },
    ],
  },

  // Admin Routes (Protected + Admin Role)
  {
    element: (
      <AdminRoute>
        <AdminLayout />
      </AdminRoute>
    ),
    children: [
      { path: '/admin/dashboard', element: <AdminDashboard /> },
      { path: '/admin/content', element: <ContentManagement /> },
      { path: '/admin/upload', element: <UploadContent /> },
      { path: '/admin/quizzes', element: <QuizManagement /> },
      { path: '/admin/subjects', element: <SubjectManagement /> },
      { path: '/admin/users', element: <UserManagement /> },
      { path: '/admin/analytics', element: <AnalyticsDashboard /> },
      { path: '/admin/notifications', element: <NotificationsPage /> },
      { path: '/admin/settings', element: <PlaceholderPage title="Admin Settings" description="Platform configuration." /> },
    ],
  },
]);
