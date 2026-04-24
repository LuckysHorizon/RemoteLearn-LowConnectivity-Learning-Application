import { TopBar } from '@/components/layout/TopBar';
import { KPICard } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import { Play, BookOpen, Globe, FlaskConical, Calculator, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@/store/i18nStore';

interface SubjectProgress {
  courseId: string;
  subject: string;
  title: string;
  totalLessons: number;
  completedLessons: number;
  progressPercentage: number;
  totalChapters: number;
}

interface ContinueLesson {
  lessonId: string;
  title: string;
  subject: string;
  chapterTitle: string;
  grade: string;
  lessonNumber: number;
  totalLessonsInChapter: number;
  percentage: number;
  positionSeconds: number;
  durationSeconds: number;
  remainingMinutes: number;
}

interface DashboardData {
  kpi: {
    hoursLearned: number;
    lessonsCompleted: number;
    avgQuizScore: string;
    totalQuizzesTaken: number;
  };
  continueLesson: ContinueLesson | null;
  subjects: SubjectProgress[];
}

const subjectIcons: Record<string, typeof FlaskConical> = {
  Science: FlaskConical,
  Mathematics: Calculator,
  Hindi: BookOpen,
  'Social Studies': Globe,
};

const subjectColors: Record<string, { bg: string; txt: string }> = {
  Science: { bg: 'bg-jade-50', txt: 'text-jade-600' },
  Mathematics: { bg: 'bg-amber-50', txt: 'text-amber-600' },
  Hindi: { bg: 'bg-blue-50', txt: 'text-blue-600' },
  'Social Studies': { bg: 'bg-red-50', txt: 'text-red-600' },
};

export function DashboardPage() {
  const navigate = useNavigate();
  const t = useTranslation();

  const { data, isLoading, error } = useQuery<DashboardData>({
    queryKey: ['dashboard', 'student'],
    queryFn: async () => {
      const { data: res } = await api.get('/dashboard/student');
      return res.data;
    },
    staleTime: 2 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <>
        <TopBar greeting />
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="flex flex-col items-center gap-3">
            <Loader2 size={24} className="text-jade-500 animate-spin" />
            <span className="text-sm text-ink-400">Loading your dashboard...</span>
          </div>
        </div>
      </>
    );
  }

  if (error || !data) {
    return (
      <>
        <TopBar greeting />
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-center">
            <p className="text-sm text-red-600 mb-2">Failed to load dashboard data.</p>
            <button
              onClick={() => window.location.reload()}
              className="text-xs text-jade-600 font-medium hover:underline cursor-pointer"
            >
              {t.common_retry}
            </button>
          </div>
        </div>
      </>
    );
  }

  const { kpi, continueLesson, subjects } = data;

  return (
    <>
      <TopBar greeting />

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <KPICard label={t.progress_hours_learned} value={kpi.hoursLearned} delta="Total time" />
        <KPICard label={t.progress_lessons_done} value={kpi.lessonsCompleted} delta={`${subjects.reduce((a, s) => a + s.totalLessons, 0)} total`} />
        <KPICard label={t.progress_quiz_avg} value={kpi.avgQuizScore} delta={`${kpi.totalQuizzesTaken} taken`} />
        <KPICard label={t.nav_courses} value={subjects.length} delta="Enrolled" />
      </div>

      {/* Continue Learning */}
      {continueLesson && (
        <div className="mb-6">
          <h4 className="label-mono text-ink-400 mb-3 text-[11px]">{t.dash_continue_learning}</h4>
          <div
            className="bg-ink-0 rounded-[var(--radius-lg)] p-5 flex items-center gap-4 border border-ink-100 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => navigate(`/lesson/${continueLesson.lessonId}`)}
          >
            <div className={cn(
              'w-[52px] h-[52px] rounded-[var(--radius-md)] border flex items-center justify-center flex-shrink-0',
              subjectColors[continueLesson.subject]?.bg || 'bg-jade-50',
              'border-jade-100'
            )}>
              {(() => {
                const Icon = subjectIcons[continueLesson.subject] || BookOpen;
                return <Icon size={24} className={subjectColors[continueLesson.subject]?.txt || 'text-jade-600'} />;
              })()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[13.5px] font-medium text-ink-900 truncate">
                {continueLesson.chapterTitle} — {continueLesson.title}
              </div>
              <div className="text-[11px] text-ink-400 mt-0.5 mb-2.5">
                {continueLesson.subject} · {continueLesson.grade} · Lesson {continueLesson.lessonNumber} of {continueLesson.totalLessonsInChapter}
              </div>
              <ProgressBar value={continueLesson.percentage} />
              <span className="text-[10px] text-ink-400 mt-1 block">
                {continueLesson.percentage}% complete · approx. {continueLesson.remainingMinutes} min remaining
              </span>
            </div>
            <div className="w-[34px] h-[34px] rounded-full bg-ink-900 flex items-center justify-center flex-shrink-0 hover:bg-jade-700 transition-colors">
              <Play size={12} fill="#fff" className="text-white ml-0.5" />
            </div>
          </div>
        </div>
      )}

      {/* No continue lesson — show welcome */}
      {!continueLesson && (
        <div className="mb-6 bg-jade-50 border border-jade-100 rounded-[var(--radius-lg)] p-5 text-center">
          <p className="text-sm text-jade-800 font-medium">{t.dash_welcome} Vidyapath!</p>
          <p className="text-xs text-jade-600 mt-1">
            Start a lesson from any subject below to begin tracking your progress.
          </p>
        </div>
      )}

      {/* All Subjects */}
      <h4 className="label-mono text-ink-400 mb-3 text-[11px]">{t.dash_your_courses} ({subjects.length})</h4>

      {subjects.length === 0 ? (
        <div className="bg-ink-0 rounded-[var(--radius-lg)] p-8 border border-ink-100 text-center">
          <p className="text-sm text-ink-500">No courses available for your grade yet.</p>
          <p className="text-xs text-ink-400 mt-1">Check back soon!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {subjects.map((subj) => {
            const colors = subjectColors[subj.subject] || { bg: 'bg-ink-50', txt: 'text-ink-600' };
            const Icon = subjectIcons[subj.subject] || BookOpen;

            return (
              <div
                key={subj.courseId}
                onClick={() => navigate(`/courses/${subj.courseId}`)}
                className="bg-ink-0 rounded-[var(--radius-lg)] p-4 border border-ink-100 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-center gap-2.5 mb-2.5">
                  <div className={cn('w-[34px] h-[34px] rounded-[var(--radius-sm)] flex items-center justify-center', colors.bg)}>
                    <Icon size={16} className={colors.txt} />
                  </div>
                  <span className="text-[13px] font-medium text-ink-800">{subj.subject}</span>
                  <Badge
                    variant={subj.completedLessons > 0 ? 'jade' : 'neutral'}
                    className="ml-auto text-[9px]"
                  >
                    {subj.completedLessons}/{subj.totalLessons} {t.courses_lessons}
                  </Badge>
                </div>
                <ProgressBar value={subj.progressPercentage} />
                <div className="flex items-center justify-between mt-2">
                  <span className="font-display text-lg font-semibold text-ink-900">{subj.progressPercentage}%</span>
                  <span className="text-[10px] text-ink-400">{subj.totalChapters} {t.courses_chapters}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
