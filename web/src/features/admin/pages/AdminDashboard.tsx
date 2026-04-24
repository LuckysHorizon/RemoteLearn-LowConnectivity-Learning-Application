import { TypeBadge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Users, BookOpen, HardDrive, CheckSquare, Pencil, Trash2, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { useState } from 'react';

interface ContentRow {
  id: string;
  title: string;
  subject: string;
  grade: string;
  type: 'VIDEO' | 'PDF' | 'AUDIO';
  status: 'PUBLISHED' | 'DRAFT' | 'ARCHIVED';
  sizeFormatted: string;
  createdAt: string;
}

interface AdminDashboardData {
  kpi: {
    totalStudents: number;
    totalTeachers: number;
    publishedLessons: number;
    draftLessons: number;
    totalCourses: number;
    totalQuizAttempts: number;
    avgQuizScore: string;
    totalStorage: string;
  };
  recentContent: ContentRow[];
}

const kpiConfig = [
  { key: 'totalStudents', label: 'Total Students', icon: Users, color: 'jade' },
  { key: 'publishedLessons', label: 'Published Lessons', icon: BookOpen, color: 'blue' },
  { key: 'totalStorage', label: 'CDN Storage', icon: HardDrive, color: 'amber' },
  { key: 'avgQuizScore', label: 'Avg. Quiz Score', icon: CheckSquare, color: 'red' },
] as const;

const iconBg: Record<string, string> = { jade: 'bg-jade-50', blue: 'bg-blue-50', amber: 'bg-amber-50', red: 'bg-red-50' };
const iconTxt: Record<string, string> = { jade: 'text-jade-600', blue: 'text-blue-600', amber: 'text-amber-600', red: 'text-red-600' };

export function AdminDashboard() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);

  const { data, isLoading, error } = useQuery<AdminDashboardData>({
    queryKey: ['dashboard', 'admin'],
    queryFn: async () => {
      const { data: res } = await api.get('/dashboard/admin');
      return res.data;
    },
    staleTime: 2 * 60 * 1000,
  });

  const deleteMut = useMutation({
    mutationFn: async (id: string) => api.delete(`/admin/lessons/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['dashboard', 'admin'] });
      setDeleteTarget(null);
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={24} className="text-jade-500 animate-spin" />
          <span className="text-sm text-ink-400">Loading admin dashboard...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <p className="text-sm text-red-600 mb-2">Failed to load admin data.</p>
          <button onClick={() => window.location.reload()} className="text-xs text-jade-600 font-medium hover:underline cursor-pointer">Retry</button>
        </div>
      </div>
    );
  }

  const { kpi, recentContent } = data;

  return (
    <>
      <div className="flex items-center gap-4 mb-7">
        <h2 className="font-display text-xl font-semibold text-ink-900 tracking-tight">Content Overview</h2>
        <div className="ml-auto flex items-center gap-2.5">
          <Button variant="primary" size="sm" onClick={() => navigate('/admin/upload')}>Upload Content</Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {kpiConfig.map((k) => {
          const value = kpi[k.key];
          return (
            <div key={k.key} className="bg-ink-0 rounded-[var(--radius-lg)] p-4 border border-ink-100">
              <div className={cn('w-8 h-8 rounded-[var(--radius-sm)] flex items-center justify-center mb-2.5', iconBg[k.color])}>
                <k.icon size={15} className={iconTxt[k.color]} />
              </div>
              <div className="font-display text-2xl font-bold text-ink-900 tracking-tight leading-none">
                {typeof value === 'number' ? value.toLocaleString() : value}
              </div>
              <div className="text-[11px] text-ink-400 mt-1">{k.label}</div>
              {k.key === 'totalStudents' && (
                <div className="text-[10px] text-jade-600 mt-1.5">{kpi.totalTeachers} teachers</div>
              )}
              {k.key === 'publishedLessons' && (
                <div className="text-[10px] text-amber-600 mt-1.5">{kpi.draftLessons} drafts</div>
              )}
              {k.key === 'avgQuizScore' && (
                <div className="text-[10px] text-ink-400 mt-1.5">{kpi.totalQuizAttempts} attempts</div>
              )}
              {k.key === 'totalStorage' && (
                <div className="text-[10px] text-ink-400 mt-1.5">{kpi.totalCourses} courses</div>
              )}
            </div>
          );
        })}
      </div>

      {/* Content Table */}
      <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 overflow-hidden">
        <div className="flex items-center gap-3 p-4 border-b border-ink-100">
          <h4 className="text-[13px] font-semibold text-ink-800 flex-1">
            All Content ({recentContent.length} lessons)
          </h4>
        </div>

        {recentContent.length === 0 ? (
          <div className="p-8 text-center text-sm text-ink-400">
            No content uploaded yet. Click "Upload Content" to get started.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-ink-50">
                  {['Title', 'Subject', 'Grade', 'Type', 'Status', 'Size', 'Actions'].map((h) => (
                    <th key={h} className="label-mono text-ink-400 text-[9px] px-4 py-2.5 text-left border-b border-ink-100">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentContent.map((r) => (
                  <tr key={r.id} className="hover:bg-ink-50 transition-colors">
                    <td className="px-4 py-3 text-xs font-medium text-ink-800 border-b border-ink-100 max-w-[240px] truncate">{r.title}</td>
                    <td className="px-4 py-3 text-xs text-ink-700 border-b border-ink-100">{r.subject}</td>
                    <td className="px-4 py-3 text-xs text-ink-700 border-b border-ink-100">{r.grade}</td>
                    <td className="px-4 py-3 border-b border-ink-100"><TypeBadge type={r.type} /></td>
                    <td className="px-4 py-3 border-b border-ink-100"><StatusBadge status={r.status.toLowerCase() as 'published' | 'draft'} /></td>
                    <td className="px-4 py-3 font-mono-ui text-[11px] text-ink-700 border-b border-ink-100">{r.sizeFormatted}</td>
                    <td className="px-4 py-3 border-b border-ink-100">
                      <div className="flex gap-2">
                        <button
                          onClick={() => navigate('/admin/content')}
                          className="w-[26px] h-[26px] rounded-[var(--radius-sm)] border border-ink-200 bg-ink-0 flex items-center justify-center cursor-pointer hover:bg-ink-50"
                          title="Edit in Content Manager"
                        >
                          <Pencil size={11} className="text-ink-500" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget({ id: r.id, title: r.title })}
                          className="w-[26px] h-[26px] rounded-[var(--radius-sm)] border border-ink-200 bg-ink-0 flex items-center justify-center cursor-pointer hover:bg-red-50"
                          title="Delete lesson"
                        >
                          <Trash2 size={11} className="text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setDeleteTarget(null)}>
          <div className="bg-ink-0 rounded-[var(--radius-lg)] shadow-2xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <p className="text-sm text-ink-800 mb-5">Delete lesson "{deleteTarget.title}"? This action cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setDeleteTarget(null)} className="px-4 py-2 text-xs text-ink-600 border border-ink-200 rounded-[var(--radius-md)] cursor-pointer hover:bg-ink-50">Cancel</button>
              <button
                onClick={() => deleteMut.mutate(deleteTarget.id)}
                disabled={deleteMut.isPending}
                className="px-4 py-2 text-xs text-white bg-red-600 rounded-[var(--radius-md)] cursor-pointer hover:bg-red-700 disabled:opacity-50"
              >
                {deleteMut.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
