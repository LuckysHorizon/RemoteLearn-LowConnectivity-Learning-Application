import { TopBar } from '@/components/layout/TopBar';
import { KPICard } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import {
  Users, BookOpen, FileDown, TrendingUp, BarChart2,
  Loader2, Trophy, Award
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts';

// ── Types ──────────────────────────────────────────────────────

interface DauEntry { date: string; users: number; }
interface LessonEntry { date: string; lessons: number; }
interface TopCourse {
  id: string; title: string; subject: string; grade: string;
  students: number; totalLessons: number;
}
interface TopQuiz {
  id: string; title: string; subject: string; lessonTitle: string;
  avgScore: number; totalAttempts: number;
}
interface AnalyticsData {
  dailyActiveUsers: DauEntry[];
  lessonsPerDay: LessonEntry[];
  topCourses: TopCourse[];
  topQuizzes: TopQuiz[];
  overview: {
    totalStudents: number;
    totalLessons: number;
    totalQuizAttempts: number;
    avgDAU: number;
  };
}

// ── Analytics Dashboard ───────────────────────────────────────

export function AnalyticsDashboard() {
  const { data, isLoading, error } = useQuery<AnalyticsData>({
    queryKey: ['admin', 'analytics'],
    queryFn: async () => {
      const { data: res } = await api.get('/admin/analytics');
      return res.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  const handleExport = async () => {
    try {
      const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
      const response = await fetch(
        `${(api.defaults.baseURL || '').replace(/\/+$/, '')}/admin/analytics/export`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vidyapath-progress-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 size={24} className="text-jade-500 animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <p className="text-sm text-red-600">Failed to load analytics data.</p>
      </div>
    );
  }

  const { dailyActiveUsers, lessonsPerDay, topCourses, topQuizzes, overview } = data;

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink-900 tracking-tight">Analytics</h1>
          <p className="text-xs text-ink-400 mt-1">Platform-wide learning metrics (last 30 days)</p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 px-4 py-2 bg-ink-900 text-white text-[12px] rounded-[var(--radius-md)] hover:bg-jade-700 transition-colors cursor-pointer"
        >
          <FileDown size={14} />
          Export CSV
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <KPICard label="Total Students" value={overview.totalStudents} delta="Registered" />
        <KPICard label="Published Lessons" value={overview.totalLessons} delta="Active" />
        <KPICard label="Quiz Attempts" value={overview.totalQuizAttempts} delta="All time" />
        <KPICard label="Avg. Daily Users" value={overview.avgDAU} delta="Last 30 days" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">

        {/* DAU Line Chart */}
        <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Users size={15} className="text-jade-500" />
            <h3 className="text-[13px] font-semibold text-ink-800">Daily Active Users</h3>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={dailyActiveUsers}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--ink-100)" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 9, fill: 'var(--ink-400)' }}
                axisLine={false} tickLine={false}
                tickFormatter={(v: string) => v.slice(5)}
              />
              <YAxis
                tick={{ fontSize: 10, fill: 'var(--ink-400)' }}
                axisLine={false} tickLine={false} width={30}
              />
              <Tooltip
                contentStyle={{ background: 'var(--ink-900)', border: 'none', borderRadius: '8px', fontSize: '11px', color: '#fff' }}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                formatter={(value: any) => [value, 'Users']}
              />
              <Line
                type="monotone" dataKey="users" stroke="var(--jade-500)"
                strokeWidth={2} dot={false} activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Lessons Per Day Bar Chart */}
        <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <BarChart2 size={15} className="text-blue-500" />
            <h3 className="text-[13px] font-semibold text-ink-800">Lessons Played / Day</h3>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={lessonsPerDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--ink-100)" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 9, fill: 'var(--ink-400)' }}
                axisLine={false} tickLine={false}
                tickFormatter={(v: string) => v.slice(5)}
              />
              <YAxis tick={{ fontSize: 10, fill: 'var(--ink-400)' }} axisLine={false} tickLine={false} width={30} />
              <Tooltip
                contentStyle={{ background: 'var(--ink-900)', border: 'none', borderRadius: '8px', fontSize: '11px', color: '#fff' }}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                formatter={(value: any) => [value, 'Lessons']}
              />
              <Bar dataKey="lessons" fill="var(--jade-500)" radius={[3, 3, 0, 0]} maxBarSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Top Courses */}
        <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Trophy size={15} className="text-amber-500" />
            <h3 className="text-[13px] font-semibold text-ink-800">Top Courses</h3>
          </div>
          {topCourses.length === 0 ? (
            <p className="text-xs text-ink-400 text-center py-8">No enrollment data yet</p>
          ) : (
            <div className="space-y-2">
              {topCourses.map((course, idx) => (
                <div key={course.id} className="flex items-center gap-3 p-2.5 rounded-[var(--radius-sm)] hover:bg-ink-50 transition-colors">
                  <span className="w-6 h-6 rounded-full bg-ink-100 flex items-center justify-center text-[10px] font-semibold text-ink-600">{idx + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[12px] font-medium text-ink-800 truncate">{course.title}</div>
                    <div className="text-[10px] text-ink-400">{course.subject} · {course.grade}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[12px] font-semibold text-ink-900">{course.students}</div>
                    <div className="text-[9px] text-ink-400">students</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Quizzes */}
        <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Award size={15} className="text-jade-500" />
            <h3 className="text-[13px] font-semibold text-ink-800">Quiz Performance</h3>
          </div>
          {topQuizzes.length === 0 ? (
            <p className="text-xs text-ink-400 text-center py-8">No quiz data yet</p>
          ) : (
            <div className="space-y-2">
              {topQuizzes.map((quiz) => (
                <div key={quiz.id} className="flex items-center gap-3 p-2.5 rounded-[var(--radius-sm)] hover:bg-ink-50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="text-[12px] font-medium text-ink-800 truncate">{quiz.title}</div>
                    <div className="text-[10px] text-ink-400">{quiz.subject} · {quiz.lessonTitle}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={quiz.avgScore >= 80 ? 'jade' : quiz.avgScore >= 50 ? 'amber' : 'red'}
                      className="text-[9px]"
                    >
                      {quiz.avgScore}% avg
                    </Badge>
                    <span className="text-[10px] text-ink-400">{quiz.totalAttempts} attempts</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
