import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import { Bell, Send, Users, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import api from '@/lib/api';
import { useState } from 'react';

// ── Types ──────────────────────────────────────────────────────

interface PushStats {
  totalSubscribers: number;
  totalStudents: number;
  subscriptionRate: number;
}

const GRADES = [
  'All Students',
  'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5',
  'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10',
  'Class 11', 'Class 12',
];

// ── Notifications Page ────────────────────────────────────────

export function NotificationsPage() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [targetGrade, setTargetGrade] = useState('All Students');
  const [sendResult, setSendResult] = useState<{ sent: number; failed: number; total: number } | null>(null);

  const { data: stats, isLoading: statsLoading } = useQuery<PushStats>({
    queryKey: ['admin', 'push', 'stats'],
    queryFn: async () => {
      const { data: res } = await api.get('/push/admin/stats');
      return res.data;
    },
    staleTime: 60 * 1000,
  });

  const sendNotification = useMutation({
    mutationFn: async () => {
      const { data: res } = await api.post('/push/admin/send', {
        title,
        body,
        targetAll: targetGrade === 'All Students',
        targetGrade: targetGrade === 'All Students' ? undefined : targetGrade,
      });
      return res.data;
    },
    onSuccess: (data) => {
      setSendResult(data);
      setTitle('');
      setBody('');
    },
  });

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink-900 tracking-tight">Push Notifications</h1>
          <p className="text-xs text-ink-400 mt-1">Send web push notifications to students</p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-jade-50 flex items-center justify-center">
            <Bell size={18} className="text-jade-600" />
          </div>
          <div>
            <div className="font-display text-xl font-semibold text-ink-900">{stats?.totalSubscribers ?? '—'}</div>
            <div className="text-[10px] text-ink-400">Subscribers</div>
          </div>
        </div>
        <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
            <Users size={18} className="text-blue-600" />
          </div>
          <div>
            <div className="font-display text-xl font-semibold text-ink-900">{stats?.totalStudents ?? '—'}</div>
            <div className="text-[10px] text-ink-400">Total Students</div>
          </div>
        </div>
        <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center">
            <Bell size={18} className="text-amber-600" />
          </div>
          <div>
            <div className="font-display text-xl font-semibold text-ink-900">{stats?.subscriptionRate ?? 0}%</div>
            <div className="text-[10px] text-ink-400">Subscription Rate</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Compose Form */}
        <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-6">
          <h3 className="text-[14px] font-semibold text-ink-800 mb-4 flex items-center gap-2">
            <Send size={14} className="text-jade-500" />
            Compose Notification
          </h3>

          <div className="space-y-4">
            <div>
              <label className="text-[11px] text-ink-500 font-medium block mb-1">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. New Science lesson available!"
                className="w-full border border-ink-200 rounded-[var(--radius-md)] px-3 py-2.5 text-[13px] text-ink-800 focus:border-jade-500 focus:outline-none"
                maxLength={100}
              />
            </div>

            <div>
              <label className="text-[11px] text-ink-500 font-medium block mb-1">Message Body</label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write the notification message..."
                rows={4}
                className="w-full border border-ink-200 rounded-[var(--radius-md)] px-3 py-2.5 text-[13px] text-ink-800 resize-none focus:border-jade-500 focus:outline-none"
                maxLength={500}
              />
              <span className="text-[10px] text-ink-300 mt-0.5 block">{body.length}/500</span>
            </div>

            <div>
              <label className="text-[11px] text-ink-500 font-medium block mb-1">Target Audience</label>
              <select
                value={targetGrade}
                onChange={(e) => setTargetGrade(e.target.value)}
                className="w-full border border-ink-200 rounded-[var(--radius-md)] px-3 py-2.5 text-[13px] text-ink-800 focus:border-jade-500 focus:outline-none bg-white"
              >
                {GRADES.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            <button
              onClick={() => sendNotification.mutate()}
              disabled={!title.trim() || !body.trim() || sendNotification.isPending}
              className={cn(
                'w-full flex items-center justify-center gap-2 py-3 rounded-[var(--radius-md)] text-[13px] font-medium cursor-pointer transition-colors',
                title.trim() && body.trim()
                  ? 'bg-jade-500 text-white hover:bg-jade-600'
                  : 'bg-ink-100 text-ink-400 cursor-not-allowed'
              )}
            >
              {sendNotification.isPending ? (
                <><Loader2 size={14} className="animate-spin" /> Sending...</>
              ) : (
                <><Send size={14} /> Send Notification</>
              )}
            </button>
          </div>
        </div>

        {/* Results & Info */}
        <div className="space-y-5">
          {/* Send Result */}
          {sendResult && (
            <div className="bg-jade-50 rounded-[var(--radius-lg)] border border-jade-100 p-5">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 size={16} className="text-jade-600" />
                <h3 className="text-[14px] font-semibold text-jade-800">Notification Sent</h3>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center">
                  <div className="font-display text-lg font-semibold text-jade-700">{sendResult.sent}</div>
                  <div className="text-[10px] text-jade-600">Delivered</div>
                </div>
                <div className="text-center">
                  <div className="font-display text-lg font-semibold text-red-600">{sendResult.failed}</div>
                  <div className="text-[10px] text-red-500">Failed</div>
                </div>
                <div className="text-center">
                  <div className="font-display text-lg font-semibold text-ink-700">{sendResult.total}</div>
                  <div className="text-[10px] text-ink-400">Targeted</div>
                </div>
              </div>
            </div>
          )}

          {/* Setup Info */}
          <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-5">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle size={14} className="text-amber-500" />
              <h3 className="text-[13px] font-semibold text-ink-800">How Push Works</h3>
            </div>
            <div className="space-y-2 text-[11px] text-ink-500">
              <p>• Students must allow notifications in their browser to receive pushes.</p>
              <p>• Notifications work even when the browser tab is closed.</p>
              <p>• On Android, they appear as native notifications. iOS Safari requires iOS 16.4+.</p>
              <p>• Failed sends automatically clean up expired subscriptions.</p>
              <p>• VAPID keys are pre-configured for this deployment.</p>
            </div>
          </div>

          {/* VAPID Key Display */}
          <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-5">
            <h3 className="text-[13px] font-semibold text-ink-800 mb-2">VAPID Public Key</h3>
            <code className="text-[9px] text-ink-400 break-all bg-ink-50 p-2 rounded block">
              {import.meta.env.VITE_VAPID_PUBLIC_KEY || 'Not configured — add VITE_VAPID_PUBLIC_KEY to frontend env'}
            </code>
          </div>
        </div>
      </div>
    </>
  );
}
