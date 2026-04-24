import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
  Search, Pencil, Trash2, X, Loader2, Users, UserCheck, UserX
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useState } from 'react';

interface UserRow {
  id: string; phone: string; firstName: string; lastName: string;
  role: 'STUDENT' | 'TEACHER' | 'ADMIN'; grade: string | null;
  preferredLanguage: string; isActive: boolean; createdAt: string;
  _count: { progress: number; quizAttempts: number };
}

const inputCls = 'w-full border border-ink-200 rounded-[var(--radius-md)] px-3 py-2 text-[13px] text-ink-800 bg-ink-0 focus:border-jade-500 focus:outline-none';
const ROLES = ['STUDENT', 'TEACHER', 'ADMIN'];
const GRADES = ['', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12'];

function ConfirmDialog({ message, onConfirm, onCancel, loading }: { message: string; onConfirm: () => void; onCancel: () => void; loading?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onCancel}>
      <div className="bg-ink-0 rounded-[var(--radius-lg)] shadow-2xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
        <p className="text-sm text-ink-800 mb-5">{message}</p>
        <div className="flex justify-end gap-2">
          <button onClick={onCancel} className="px-4 py-2 text-xs text-ink-600 border border-ink-200 rounded-[var(--radius-md)] cursor-pointer">Cancel</button>
          <button onClick={onConfirm} disabled={loading} className="px-4 py-2 text-xs text-white bg-red-600 rounded-[var(--radius-md)] cursor-pointer disabled:opacity-50">{loading ? 'Deleting...' : 'Delete'}</button>
        </div>
      </div>
    </div>
  );
}

export function UserManagement() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [editUser, setEditUser] = useState<UserRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  // Edit form state
  const [editForm, setEditForm] = useState({ firstName: '', lastName: '', role: '', grade: '', isActive: true, preferredLanguage: 'hi' });

  const { data: users, isLoading } = useQuery<UserRow[]>({
    queryKey: ['admin', 'users', roleFilter, search],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (roleFilter) params.set('role', roleFilter);
      if (search) params.set('search', search);
      const { data: r } = await api.get(`/admin/users?${params}`);
      return r.data;
    },
  });

  const updateMut = useMutation({
    mutationFn: async () => {
      if (!editUser) return;
      return api.put(`/admin/users/${editUser.id}`, {
        firstName: editForm.firstName,
        lastName: editForm.lastName,
        role: editForm.role,
        grade: editForm.grade || null,
        isActive: editForm.isActive,
        preferredLanguage: editForm.preferredLanguage,
      });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'users'] }); setEditUser(null); },
  });

  const deleteMut = useMutation({
    mutationFn: async (id: string) => api.delete(`/admin/users/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'users'] }); setDeleteTarget(null); },
  });

  const openEdit = (u: UserRow) => {
    setEditUser(u);
    setEditForm({
      firstName: u.firstName, lastName: u.lastName,
      role: u.role, grade: u.grade || '',
      isActive: u.isActive, preferredLanguage: u.preferredLanguage,
    });
  };

  const roleBadgeVariant = (role: string) => {
    if (role === 'ADMIN') return 'red' as const;
    if (role === 'TEACHER') return 'amber' as const;
    return 'jade' as const;
  };

  const formatDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  if (isLoading) return <div className="flex items-center justify-center min-h-[40vh]"><Loader2 size={24} className="text-jade-500 animate-spin" /></div>;

  const activeCount = users?.filter(u => u.isActive).length || 0;
  const inactiveCount = (users?.length || 0) - activeCount;

  return (
    <>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <h2 className="font-display text-xl font-semibold text-ink-900 tracking-tight">User Management</h2>
        <span className="text-xs text-ink-400">{users?.length || 0} users</span>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="bg-ink-0 rounded-[var(--radius-md)] border border-ink-100 p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-[var(--radius-sm)] bg-jade-50 flex items-center justify-center"><Users size={14} className="text-jade-600" /></div>
          <div><div className="font-display text-lg font-bold text-ink-900">{users?.length || 0}</div><div className="text-[10px] text-ink-400">Total Users</div></div>
        </div>
        <div className="bg-ink-0 rounded-[var(--radius-md)] border border-ink-100 p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-[var(--radius-sm)] bg-blue-50 flex items-center justify-center"><UserCheck size={14} className="text-blue-600" /></div>
          <div><div className="font-display text-lg font-bold text-ink-900">{activeCount}</div><div className="text-[10px] text-ink-400">Active</div></div>
        </div>
        <div className="bg-ink-0 rounded-[var(--radius-md)] border border-ink-100 p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-[var(--radius-sm)] bg-red-50 flex items-center justify-center"><UserX size={14} className="text-red-600" /></div>
          <div><div className="font-display text-lg font-bold text-ink-900">{inactiveCount}</div><div className="text-[10px] text-ink-400">Inactive</div></div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-5">
        <div className="flex-1 relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            className={cn(inputCls, 'pl-8')}
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or phone..."
          />
        </div>
        <select className={cn(inputCls, 'w-36')} value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      {/* User Table */}
      <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 overflow-hidden">
        {(users || []).length === 0 ? (
          <div className="p-8 text-center text-sm text-ink-400">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-ink-50">
                  {['Name', 'Phone', 'Role', 'Grade', 'Status', 'Lessons', 'Quizzes', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="label-mono text-ink-400 text-[9px] px-4 py-2.5 text-left border-b border-ink-100">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(users || []).map(user => (
                  <tr key={user.id} className="hover:bg-ink-50 transition-colors">
                    <td className="px-4 py-3 border-b border-ink-100">
                      <div className="flex items-center gap-2">
                        <div className={cn('w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold text-white', user.isActive ? 'bg-jade-500' : 'bg-ink-300')}>
                          {user.firstName[0]}{user.lastName[0]}
                        </div>
                        <div>
                          <div className="text-xs font-medium text-ink-800">{user.firstName} {user.lastName}</div>
                          <div className="text-[10px] text-ink-400">{user.preferredLanguage === 'hi' ? 'Hindi' : 'English'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-600 border-b border-ink-100 font-mono-ui">{user.phone}</td>
                    <td className="px-4 py-3 border-b border-ink-100"><Badge variant={roleBadgeVariant(user.role)} className="text-[9px]">{user.role}</Badge></td>
                    <td className="px-4 py-3 text-xs text-ink-600 border-b border-ink-100">{user.grade || '—'}</td>
                    <td className="px-4 py-3 border-b border-ink-100">
                      <span className={cn('inline-flex items-center gap-1 text-[10px] font-medium', user.isActive ? 'text-jade-600' : 'text-red-500')}>
                        <span className={cn('w-1.5 h-1.5 rounded-full', user.isActive ? 'bg-jade-500' : 'bg-red-400')} />
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-600 border-b border-ink-100">{user._count.progress}</td>
                    <td className="px-4 py-3 text-xs text-ink-600 border-b border-ink-100">{user._count.quizAttempts}</td>
                    <td className="px-4 py-3 text-xs text-ink-400 border-b border-ink-100">{formatDate(user.createdAt)}</td>
                    <td className="px-4 py-3 border-b border-ink-100">
                      <div className="flex gap-1.5">
                        <button onClick={() => openEdit(user)} className="w-7 h-7 rounded-[var(--radius-sm)] border border-ink-200 bg-ink-0 flex items-center justify-center cursor-pointer hover:bg-ink-50"><Pencil size={11} className="text-ink-500" /></button>
                        <button onClick={() => setDeleteTarget({ id: user.id, name: `${user.firstName} ${user.lastName}` })} className="w-7 h-7 rounded-[var(--radius-sm)] border border-ink-200 bg-ink-0 flex items-center justify-center cursor-pointer hover:bg-red-50"><Trash2 size={11} className="text-red-500" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Edit User Modal ─────────────────────────────────── */}
      {editUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setEditUser(null)}>
          <div className="bg-ink-0 rounded-[var(--radius-lg)] shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-ink-100">
              <h3 className="font-display text-[15px] font-semibold text-ink-900">Edit User</h3>
              <button onClick={() => setEditUser(null)} className="w-7 h-7 rounded-full bg-ink-50 flex items-center justify-center hover:bg-ink-100 cursor-pointer"><X size={13} /></button>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="text-xs font-medium text-ink-600 block mb-1.5">First Name</label>
                  <input className={inputCls} value={editForm.firstName} onChange={e => setEditForm({ ...editForm, firstName: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-ink-600 block mb-1.5">Last Name</label>
                  <input className={inputCls} value={editForm.lastName} onChange={e => setEditForm({ ...editForm, lastName: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="text-xs font-medium text-ink-600 block mb-1.5">Role</label>
                  <select className={inputCls} value={editForm.role} onChange={e => setEditForm({ ...editForm, role: e.target.value })}>
                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-ink-600 block mb-1.5">Grade</label>
                  <select className={inputCls} value={editForm.grade} onChange={e => setEditForm({ ...editForm, grade: e.target.value })}>
                    {GRADES.map(g => <option key={g} value={g}>{g || 'None'}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="text-xs font-medium text-ink-600 block mb-1.5">Language</label>
                  <select className={inputCls} value={editForm.preferredLanguage} onChange={e => setEditForm({ ...editForm, preferredLanguage: e.target.value })}>
                    <option value="hi">Hindi</option><option value="en">English</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-ink-600 block mb-1.5">Status</label>
                  <div className="flex items-center gap-3 mt-1">
                    <button
                      onClick={() => setEditForm({ ...editForm, isActive: !editForm.isActive })}
                      className={cn('relative w-10 h-5 rounded-full cursor-pointer transition-colors', editForm.isActive ? 'bg-jade-500' : 'bg-ink-300')}
                    >
                      <span className={cn('absolute w-4 h-4 rounded-full bg-white top-0.5 transition-transform', editForm.isActive ? 'left-5.5' : 'left-0.5')} />
                    </button>
                    <span className="text-xs text-ink-600">{editForm.isActive ? 'Active' : 'Inactive'}</span>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-2">
                <button onClick={() => setEditUser(null)} className="px-4 py-2 text-xs text-ink-600 border border-ink-200 rounded-[var(--radius-md)] cursor-pointer hover:bg-ink-50">Cancel</button>
                <Button variant="primary" size="sm" onClick={() => updateMut.mutate()} disabled={updateMut.isPending}>
                  {updateMut.isPending ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteTarget && (
        <ConfirmDialog
          message={`Delete user "${deleteTarget.name}"? All their progress and quiz data will be lost.`}
          onConfirm={() => deleteMut.mutate(deleteTarget.id)}
          onCancel={() => setDeleteTarget(null)}
          loading={deleteMut.isPending}
        />
      )}
    </>
  );
}
