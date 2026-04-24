import { TopBar } from '@/components/layout/TopBar';
import { KPICard } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import {
  BookOpen, Flame, CheckSquare, Star, Award, Timer,
  BarChart2, TrendingUp, Loader2, Trophy
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useTranslation } from '@/store/i18nStore';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts';

// ── Types ──────────────────────────────────────────────────────

interface WeeklyDay {
  day: string;
  date: string;
  hours: number;
}

interface SubjectProgress {
  subject: string;
  courseTitle: string;
  totalLessons: number;
  completedLessons: number;
  percentage: number;
}

interface QuizPerformance {
  avgScore: number;
  totalAttempts: number;
  recentAttempts: {
    quizTitle: string;
    score: number;
    timeTaken: number;
    date: string;
  }[];
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  earned: boolean;
}

interface AnalyticsData {
  weeklyActivity: WeeklyDay[];
  subjectCompletion: SubjectProgress[];
  quizPerformance: QuizPerformance;
  kpi: {
    hoursLearned: number;
    lessonsCompleted: number;
    lessonsStarted: number;
    streak: number;
  };
  achievements: Achievement[];
}

// ── Icon Map ──────────────────────────────────────────────────

const achievementIcons: Record<string, typeof BookOpen> = {
  BookOpen, Flame, CheckSquare, Star, Award, Timer,
};

const subjectColors = [
  { bar: '#2d9966', bg: 'bg-jade-50', text: 'text-jade-600' },
  { bar: '#2563eb', bg: 'bg-blue-50', text: 'text-blue-600' },
  { bar: '#d97706', bg: 'bg-amber-50', text: 'text-amber-600' },
  { bar: '#dc2626', bg: 'bg-red-50', text: 'text-red-600' },
  { bar: '#7c3aed', bg: 'bg-purple-50', text: 'text-purple-600' },
  { bar: '#0891b2', bg: 'bg-cyan-50', text: 'text-cyan-600' },
];

// ── Quiz Score Ring ──────────────────────────────────────────

function ScoreRing({ score, size = 120 }: { score: number; size?: number }) {
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="var(--ink-100)" strokeWidth={8}
        />
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="var(--jade-500)" strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-2xl font-bold text-ink-900">{score}%</span>
        <span className="text-[9px] text-ink-400 label-mono">AVG SCORE</span>
      </div>
    </div>
  );
}

// ── Main Page ───────────────────────────────────────────────

export function ProgressPage() {
  const t = useTranslation();
  const { data, isLoading, error } = useQuery<AnalyticsData>({
    queryKey: ['progress', 'analytics'],
    queryFn: async () => {
      const { data: res } = await api.get('/progress/analytics');
      return res.data;
    },
    staleTime: 2 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <>
        <TopBar />
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="flex flex-col items-center gap-3">
            <Loader2 size={24} className="text-jade-500 animate-spin" />
            <span className="text-sm text-ink-400">{t.common_loading}</span>
          </div>
        </div>
      </>
    );
  }

  if (error || !data) {
    return (
      <>
        <TopBar />
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-center">
            <p className="text-sm text-red-600 mb-2">Failed to load progress data.</p>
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

  const { weeklyActivity, subjectCompletion, quizPerformance, kpi, achievements } = data;
  const earnedCount = achievements.filter((a) => a.earned).length;

  return (
    <>
      <TopBar />

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink-900 tracking-tight">{t.progress_title}</h1>
          <p className="text-xs text-ink-400 mt-1">Track your learning journey</p>
        </div>
        {kpi.streak > 0 && (
          <Badge variant="jade" className="text-[11px] flex items-center gap-1.5 px-3 py-1.5">
            <Flame size={13} />
            {kpi.streak}-day streak
          </Badge>
        )}
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <KPICard label={t.progress_hours_learned} value={kpi.hoursLearned} delta="Total time" />
        <KPICard label={t.progress_lessons_done} value={kpi.lessonsCompleted} delta={`${kpi.lessonsStarted} started`} />
        <KPICard label={t.progress_quiz_avg} value={quizPerformance.avgScore > 0 ? `${quizPerformance.avgScore}%` : '—'} delta={`${quizPerformance.totalAttempts} taken`} />
        <KPICard label={t.progress_achievements} value={earnedCount} delta={`${achievements.length - earnedCount} locked`} />
      </div>

      {/* Two Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">

        {/* Left — Weekly Activity */}
        <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <BarChart2 size={15} className="text-jade-500" />
            <h3 className="text-[13px] font-semibold text-ink-800">{t.progress_weekly_activity}</h3>
          </div>
          {weeklyActivity.some((d) => d.hours > 0) ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weeklyActivity} barCategoryGap="24%">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--ink-100)" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: 'var(--ink-400)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: 'var(--ink-400)' }}
                  axisLine={false}
                  tickLine={false}
                  width={30}
                  tickFormatter={(v: number) => `${v}h`}
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--ink-900)',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#fff',
                  }}
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  formatter={(value: any) => [`${value} hrs`, 'Studied']}
                />
                <Bar dataKey="hours" radius={[4, 4, 0, 0]} maxBarSize={36}>
                  {weeklyActivity.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={entry.hours > 0 ? 'var(--jade-500)' : 'var(--ink-100)'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[200px] text-center">
              <BarChart2 size={32} className="text-ink-200 mb-2" />
              <p className="text-xs text-ink-400">No activity this week</p>
              <p className="text-[10px] text-ink-300 mt-0.5">Start a lesson to see your progress here</p>
            </div>
          )}
        </div>

        {/* Right — Subject Completion */}
        <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={15} className="text-jade-500" />
            <h3 className="text-[13px] font-semibold text-ink-800">{t.progress_subject_progress}</h3>
          </div>
          {subjectCompletion.length > 0 ? (
            <div className="space-y-4">
              {subjectCompletion.map((subj, idx) => {
                const color = subjectColors[idx % subjectColors.length]!;
                return (
                  <div key={subj.subject}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[12px] font-medium text-ink-700">{subj.subject}</span>
                      <span className="text-[11px] text-ink-400">
                        {subj.completedLessons}/{subj.totalLessons} {t.courses_lessons}
                      </span>
                    </div>
                    <div className="h-2 bg-ink-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${subj.percentage}%`, backgroundColor: color.bar }}
                      />
                    </div>
                    <span className="text-[10px] text-ink-400 mt-0.5 block">{subj.percentage}% complete</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-[200px] text-center">
              <BookOpen size={32} className="text-ink-200 mb-2" />
              <p className="text-xs text-ink-400">No subjects enrolled yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Quiz Performance + Achievements Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">

        {/* Quiz Performance */}
        <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <CheckSquare size={15} className="text-jade-500" />
            <h3 className="text-[13px] font-semibold text-ink-800">Quiz Performance</h3>
          </div>

          <div className="flex items-center gap-6">
            <ScoreRing score={quizPerformance.avgScore} />

            <div className="flex-1 space-y-2.5">
              <div className="bg-ink-50 rounded-[var(--radius-md)] p-3 flex items-center justify-between">
                <span className="text-[11px] text-ink-500">Total Quizzes</span>
                <span className="font-display text-lg font-semibold text-ink-900">{quizPerformance.totalAttempts}</span>
              </div>
              {quizPerformance.recentAttempts.length > 0 && (
                <div className="space-y-1.5">
                  <span className="label-mono text-ink-400 text-[9px]">Recent</span>
                  {quizPerformance.recentAttempts.slice(0, 3).map((a, i) => (
                    <div key={i} className="flex items-center justify-between text-[11px]">
                      <span className="text-ink-600 truncate max-w-[140px]">{a.quizTitle}</span>
                      <Badge variant={a.score >= 80 ? 'jade' : a.score >= 50 ? 'amber' : 'red'} className="text-[9px]">
                        {a.score}%
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Achievement Badges */}
        <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Trophy size={15} className="text-amber-500" />
            <h3 className="text-[13px] font-semibold text-ink-800">{t.progress_achievements}</h3>
            <Badge variant="neutral" className="ml-auto text-[9px]">{earnedCount} earned</Badge>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {achievements.map((badge) => {
              const Icon = achievementIcons[badge.icon] || Star;
              return (
                <div
                  key={badge.id + (badge.earned ? '-earned' : '-locked')}
                  className={cn(
                    'flex flex-col items-center text-center p-3 rounded-[var(--radius-md)] transition-all',
                    badge.earned
                      ? 'bg-jade-50 border border-jade-100'
                      : 'bg-ink-50 border border-ink-100 opacity-50'
                  )}
                >
                  <div className={cn(
                    'w-10 h-10 rounded-full flex items-center justify-center mb-2',
                    badge.earned ? 'bg-jade-100' : 'bg-ink-100'
                  )}>
                    <Icon size={18} className={badge.earned ? 'text-jade-600' : 'text-ink-300'} />
                  </div>
                  <span className={cn('text-[10px] font-medium', badge.earned ? 'text-jade-800' : 'text-ink-400')}>
                    {badge.title}
                  </span>
                  <span className="text-[9px] text-ink-400 mt-0.5 leading-tight">{badge.description}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
