import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import {
  Plus, Pencil, Trash2, X, Loader2, Palette,
  FlaskConical, Calculator, BookOpen, Globe, Languages,
  Music, Atom, Landmark, PenTool, Cpu, Dumbbell, Heart
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useState } from 'react';

interface SubjectRow {
  id: string; name: string; icon: string; color: string; createdAt: string;
}

const ICON_OPTIONS = [
  { name: 'FlaskConical', label: 'Science' },
  { name: 'Calculator', label: 'Math' },
  { name: 'BookOpen', label: 'Book' },
  { name: 'Globe', label: 'Globe' },
  { name: 'Languages', label: 'Languages' },
  { name: 'Music', label: 'Music' },
  { name: 'Atom', label: 'Atom' },
  { name: 'Landmark', label: 'History' },
  { name: 'PenTool', label: 'Art' },
  { name: 'Cpu', label: 'Computer' },
  { name: 'Dumbbell', label: 'Sports' },
  { name: 'Heart', label: 'Health' },
];

const COLOR_OPTIONS = [
  { name: 'jade', label: 'Green', css: 'bg-jade-500' },
  { name: 'blue', label: 'Blue', css: 'bg-blue-500' },
  { name: 'amber', label: 'Amber', css: 'bg-amber-500' },
  { name: 'red', label: 'Red', css: 'bg-red-500' },
  { name: 'purple', label: 'Purple', css: 'bg-purple-500' },
  { name: 'pink', label: 'Pink', css: 'bg-pink-500' },
  { name: 'teal', label: 'Teal', css: 'bg-teal-500' },
  { name: 'orange', label: 'Orange', css: 'bg-orange-500' },
];

const iconMap: Record<string, React.ElementType> = {
  FlaskConical, Calculator, BookOpen, Globe, Languages,
  Music, Atom, Landmark, PenTool, Cpu, Dumbbell, Heart,
};

const colorBg: Record<string, string> = {
  jade: 'bg-jade-50', blue: 'bg-blue-50', amber: 'bg-amber-50', red: 'bg-red-50',
  purple: 'bg-purple-50', pink: 'bg-pink-50', teal: 'bg-teal-50', orange: 'bg-orange-50',
};
const colorTxt: Record<string, string> = {
  jade: 'text-jade-600', blue: 'text-blue-600', amber: 'text-amber-600', red: 'text-red-600',
  purple: 'text-purple-600', pink: 'text-pink-600', teal: 'text-teal-600', orange: 'text-orange-600',
};
const colorDot: Record<string, string> = {
  jade: 'bg-jade-500', blue: 'bg-blue-500', amber: 'bg-amber-500', red: 'bg-red-500',
  purple: 'bg-purple-500', pink: 'bg-pink-500', teal: 'bg-teal-500', orange: 'bg-orange-500',
};

const inputCls = 'w-full border border-ink-200 rounded-[var(--radius-md)] px-3 py-2 text-[13px] text-ink-800 bg-ink-0 focus:border-jade-500 focus:outline-none';

export function SubjectManagement() {
  const qc = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editSubject, setEditSubject] = useState<SubjectRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  const [formName, setFormName] = useState('');
  const [formIcon, setFormIcon] = useState('BookOpen');
  const [formColor, setFormColor] = useState('jade');

  const { data: subjects, isLoading } = useQuery<SubjectRow[]>({
    queryKey: ['admin', 'subjects'],
    queryFn: async () => { const { data: r } = await api.get('/admin/subjects'); return r.data; },
  });

  const saveMut = useMutation({
    mutationFn: async () => {
      const body = { name: formName, icon: formIcon, color: formColor };
      if (editSubject) return api.put(`/admin/subjects/${editSubject.id}`, body);
      return api.post('/admin/subjects', body);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'subjects'] }); closeModal(); },
  });

  const deleteMut = useMutation({
    mutationFn: async (id: string) => api.delete(`/admin/subjects/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'subjects'] }); setDeleteTarget(null); },
  });

  const openCreate = () => {
    setEditSubject(null); setFormName(''); setFormIcon('BookOpen'); setFormColor('jade');
    setShowModal(true);
  };

  const openEdit = (s: SubjectRow) => {
    setEditSubject(s); setFormName(s.name); setFormIcon(s.icon); setFormColor(s.color);
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditSubject(null); };

  if (isLoading) return <div className="flex items-center justify-center min-h-[40vh]"><Loader2 size={24} className="text-jade-500 animate-spin" /></div>;

  return (
    <>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Palette size={18} className="text-jade-500" />
        <h2 className="font-display text-xl font-semibold text-ink-900 tracking-tight">Subject Management</h2>
        <span className="text-xs text-ink-400">{subjects?.length || 0} subjects</span>
        <div className="ml-auto">
          <Button variant="primary" size="sm" onClick={openCreate}><Plus size={13} className="mr-1" /> New Subject</Button>
        </div>
      </div>

      <p className="text-xs text-ink-400 mb-5">Subjects appear in the student course catalog as filter pills and are used when creating courses.</p>

      {/* Subject Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {(subjects || []).map(s => {
          const Icon = iconMap[s.icon] || BookOpen;
          return (
            <div key={s.id} className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-4 flex items-center gap-3 group hover:border-ink-200 transition-colors">
              <div className={cn('w-10 h-10 rounded-[var(--radius-md)] flex items-center justify-center', colorBg[s.color] || 'bg-ink-50')}>
                <Icon size={18} className={colorTxt[s.color] || 'text-ink-500'} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-ink-800">{s.name}</div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={cn('w-2 h-2 rounded-full', colorDot[s.color] || 'bg-ink-300')} />
                  <span className="text-[10px] text-ink-400 capitalize">{s.color}</span>
                </div>
              </div>
              <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEdit(s)} className="w-7 h-7 rounded-[var(--radius-sm)] border border-ink-200 bg-ink-0 flex items-center justify-center cursor-pointer hover:bg-ink-50">
                  <Pencil size={11} className="text-ink-500" />
                </button>
                <button onClick={() => setDeleteTarget({ id: s.id, name: s.name })} className="w-7 h-7 rounded-[var(--radius-sm)] border border-ink-200 bg-ink-0 flex items-center justify-center cursor-pointer hover:bg-red-50">
                  <Trash2 size={11} className="text-red-500" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {(subjects || []).length === 0 && (
        <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-8 text-center mt-4">
          <p className="text-sm text-ink-400 mb-3">No subjects yet. Add your first subject to get started.</p>
          <Button variant="primary" size="sm" onClick={openCreate}><Plus size={13} className="mr-1" /> Add Subject</Button>
        </div>
      )}

      {/* ── Modal ───────────────────────────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={closeModal}>
          <div className="bg-ink-0 rounded-[var(--radius-lg)] shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-ink-100">
              <h3 className="font-display text-[15px] font-semibold text-ink-900">{editSubject ? 'Edit Subject' : 'Create Subject'}</h3>
              <button onClick={closeModal} className="w-7 h-7 rounded-full bg-ink-50 flex items-center justify-center hover:bg-ink-100 cursor-pointer"><X size={13} /></button>
            </div>
            <div className="p-5">
              {/* Name */}
              <div className="mb-4">
                <label className="text-xs font-medium text-ink-600 block mb-1.5">Subject Name</label>
                <input className={inputCls} value={formName} onChange={e => setFormName(e.target.value)} placeholder="e.g. Physics" />
              </div>

              {/* Icon Picker */}
              <div className="mb-4">
                <label className="text-xs font-medium text-ink-600 block mb-1.5">Icon</label>
                <div className="grid grid-cols-6 gap-2">
                  {ICON_OPTIONS.map(opt => {
                    const Icon = iconMap[opt.name] || BookOpen;
                    return (
                      <button
                        key={opt.name}
                        onClick={() => setFormIcon(opt.name)}
                        className={cn(
                          'w-full aspect-square rounded-[var(--radius-md)] border flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all',
                          formIcon === opt.name ? 'border-jade-500 bg-jade-50' : 'border-ink-200 hover:border-ink-300'
                        )}
                      >
                        <Icon size={16} className={formIcon === opt.name ? 'text-jade-600' : 'text-ink-400'} />
                        <span className="text-[8px] text-ink-400">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Color Picker */}
              <div className="mb-5">
                <label className="text-xs font-medium text-ink-600 block mb-1.5">Color Theme</label>
                <div className="flex gap-2 flex-wrap">
                  {COLOR_OPTIONS.map(opt => (
                    <button
                      key={opt.name}
                      onClick={() => setFormColor(opt.name)}
                      className={cn(
                        'w-8 h-8 rounded-full cursor-pointer ring-2 ring-offset-2 transition-all',
                        opt.css,
                        formColor === opt.name ? 'ring-ink-800' : 'ring-transparent hover:ring-ink-200'
                      )}
                      title={opt.label}
                    />
                  ))}
                </div>
              </div>

              {/* Preview */}
              <div className="mb-5 p-3 bg-ink-50 rounded-[var(--radius-md)] flex items-center gap-3">
                <div className={cn('w-8 h-8 rounded-[var(--radius-sm)] flex items-center justify-center', colorBg[formColor])}>
                  {(() => { const I = iconMap[formIcon] || BookOpen; return <I size={15} className={colorTxt[formColor]} />; })()}
                </div>
                <span className="text-sm font-medium text-ink-700">{formName || 'Subject Preview'}</span>
              </div>

              <div className="flex justify-end gap-2">
                <button onClick={closeModal} className="px-4 py-2 text-xs text-ink-600 border border-ink-200 rounded-[var(--radius-md)] cursor-pointer hover:bg-ink-50">Cancel</button>
                <Button variant="primary" size="sm" onClick={() => saveMut.mutate()} disabled={saveMut.isPending || !formName.trim()}>
                  {saveMut.isPending ? 'Saving...' : editSubject ? 'Update Subject' : 'Create Subject'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setDeleteTarget(null)}>
          <div className="bg-ink-0 rounded-[var(--radius-lg)] shadow-2xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <p className="text-sm text-ink-800 mb-5">Delete subject "{deleteTarget.name}"? Courses using this subject won't be affected.</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setDeleteTarget(null)} className="px-4 py-2 text-xs text-ink-600 border border-ink-200 rounded-[var(--radius-md)] cursor-pointer">Cancel</button>
              <button onClick={() => deleteMut.mutate(deleteTarget.id)} disabled={deleteMut.isPending} className="px-4 py-2 text-xs text-white bg-red-600 rounded-[var(--radius-md)] cursor-pointer disabled:opacity-50">
                {deleteMut.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
