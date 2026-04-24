import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { StatusBadge, TypeBadge } from '@/components/ui/Badge';
import {
  Plus, Pencil, Trash2, ChevronDown, ChevronRight, X,
  Loader2, BookOpen, Layers, FileText
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useState } from 'react';

// ── Types ──────────────────────────────────────────────────────
interface LessonRow {
  id: string; title: string; mediaType: 'VIDEO' | 'PDF' | 'AUDIO';
  mediaUrl: string; durationSeconds: number; status: string; sequenceOrder: number;
  description?: string; keyPoints?: string[];
}

interface ChapterRow {
  id: string; title: string; sequenceOrder: number;
  lessons: LessonRow[]; _count: { lessons: number };
}

interface CourseRow {
  id: string; title: string; subject: string; grade: string;
  language: string; description: string | null; status: string;
  chapters: ChapterRow[]; _count: { chapters: number };
}

type ModalMode = null | 'createCourse' | 'editCourse' | 'createChapter' | 'editChapter' | 'createLesson' | 'editLesson';

interface SubjectOption { id: string; name: string; }

const STATUSES = ['DRAFT', 'PUBLISHED', 'ARCHIVED'];
const MEDIA_TYPES = ['VIDEO', 'PDF', 'AUDIO'];

// ── Reusable Modal Shell ────────────────────────────────────────
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="bg-ink-0 rounded-[var(--radius-lg)] shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-ink-100">
          <h3 className="font-display text-[15px] font-semibold text-ink-900">{title}</h3>
          <button onClick={onClose} className="w-7 h-7 rounded-full bg-ink-50 flex items-center justify-center hover:bg-ink-100 cursor-pointer">
            <X size={13} className="text-ink-500" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <label className="text-xs font-medium text-ink-600 block mb-1.5">{label}</label>
      {children}
    </div>
  );
}

const inputCls = 'w-full border border-ink-200 rounded-[var(--radius-md)] px-3 py-2 text-[13px] text-ink-800 bg-ink-0 focus:border-jade-500 focus:outline-none';
const selectCls = inputCls;

// ── Delete Confirmation ─────────────────────────────────────────
function ConfirmDialog({ message, onConfirm, onCancel, loading }: { message: string; onConfirm: () => void; onCancel: () => void; loading?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onCancel}>
      <div className="bg-ink-0 rounded-[var(--radius-lg)] shadow-2xl p-6 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
        <p className="text-sm text-ink-800 mb-5">{message}</p>
        <div className="flex justify-end gap-2">
          <button onClick={onCancel} className="px-4 py-2 text-xs text-ink-600 border border-ink-200 rounded-[var(--radius-md)] cursor-pointer hover:bg-ink-50">Cancel</button>
          <button onClick={onConfirm} disabled={loading} className="px-4 py-2 text-xs text-white bg-red-600 rounded-[var(--radius-md)] cursor-pointer hover:bg-red-700 disabled:opacity-50">
            {loading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════

export function ContentManagement() {
  const qc = useQueryClient();
  const [modal, setModal] = useState<ModalMode>(null);
  const [expandedCourses, setExpandedCourses] = useState<Set<string>>(new Set());
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set());

  // Selected items for editing
  const [editCourse, setEditCourse] = useState<CourseRow | null>(null);
  const [editChapter, setEditChapter] = useState<ChapterRow | null>(null);
  const [editLesson, setEditLesson] = useState<LessonRow | null>(null);
  const [parentCourseId, setParentCourseId] = useState('');
  const [parentChapterId, setParentChapterId] = useState('');

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'course' | 'chapter' | 'lesson'; id: string; name: string } | null>(null);

  // Form state
  const [form, setForm] = useState<Record<string, string>>({});

  const { data: courses, isLoading } = useQuery<CourseRow[]>({
    queryKey: ['admin', 'courses'],
    queryFn: async () => { const { data: r } = await api.get('/admin/courses'); return r.data; },
  });

  const { data: subjectList } = useQuery<SubjectOption[]>({
    queryKey: ['admin', 'subjects'],
    queryFn: async () => { const { data: r } = await api.get('/admin/subjects'); return r.data; },
  });
  const subjectNames = (subjectList || []).map(s => s.name);

  // ── Mutations ─────────────────────────────────────────────
  const courseMut = useMutation({
    mutationFn: async (data: { mode: 'create' | 'update'; id?: string; body: Record<string, string> }) => {
      if (data.mode === 'create') return api.post('/admin/courses', data.body);
      return api.put(`/admin/courses/${data.id}`, data.body);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'courses'] }); setModal(null); },
  });

  const chapterMut = useMutation({
    mutationFn: async (data: { mode: 'create' | 'update'; id?: string; body: Record<string, string> }) => {
      if (data.mode === 'create') return api.post('/admin/chapters', data.body);
      return api.put(`/admin/chapters/${data.id}`, data.body);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'courses'] }); setModal(null); },
  });

  const lessonMut = useMutation({
    mutationFn: async (data: { mode: 'create' | 'update'; id?: string; body: Record<string, unknown> }) => {
      if (data.mode === 'create') return api.post('/admin/lessons', data.body);
      return api.put(`/admin/lessons/${data.id}`, data.body);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'courses'] }); setModal(null); },
  });

  const deleteMut = useMutation({
    mutationFn: async ({ type, id }: { type: string; id: string }) => {
      return api.delete(`/admin/${type}s/${id}`);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'courses'] }); setDeleteTarget(null); },
  });

  // ── Handlers ──────────────────────────────────────────────
  const openCreateCourse = () => { setForm({ title: '', subject: subjectNames[0] || '', grade: '', language: 'hi', description: '', status: 'DRAFT' }); setModal('createCourse'); };
  const openEditCourse = (c: CourseRow) => { setEditCourse(c); setForm({ title: c.title, subject: c.subject, grade: c.grade, language: c.language, description: c.description || '', status: c.status }); setModal('editCourse'); };
  const openCreateChapter = (courseId: string) => { setParentCourseId(courseId); setForm({ title: '' }); setModal('createChapter'); };
  const openEditChapter = (ch: ChapterRow) => { setEditChapter(ch); setForm({ title: ch.title }); setModal('editChapter'); };
  const openCreateLesson = (chapterId: string) => { setParentChapterId(chapterId); setForm({ title: '', description: '', mediaType: 'VIDEO', mediaUrl: '', durationSeconds: '0', status: 'DRAFT', keyPoints: '' }); setModal('createLesson'); };
  const openEditLesson = (l: LessonRow) => { setEditLesson(l); setForm({ title: l.title, description: l.description || '', mediaType: l.mediaType, mediaUrl: l.mediaUrl, durationSeconds: String(l.durationSeconds), status: l.status, keyPoints: l.keyPoints?.join('\n') || '' }); setModal('editLesson'); };

  const saveCourse = () => {
    if (modal === 'createCourse') courseMut.mutate({ mode: 'create', body: form });
    else if (editCourse) courseMut.mutate({ mode: 'update', id: editCourse.id, body: form });
  };

  const saveChapter = () => {
    if (modal === 'createChapter') chapterMut.mutate({ mode: 'create', body: { ...form, courseId: parentCourseId } });
    else if (editChapter) chapterMut.mutate({ mode: 'update', id: editChapter.id, body: form });
  };

  const saveLesson = () => {
    const keyPoints = form.keyPoints ? form.keyPoints.split('\n').filter(Boolean) : [];
    const body = { ...form, durationSeconds: parseInt(form.durationSeconds || '0'), keyPoints };
    if (modal === 'createLesson') lessonMut.mutate({ mode: 'create', body: { ...body, chapterId: parentChapterId } });
    else if (editLesson) lessonMut.mutate({ mode: 'update', id: editLesson.id, body });
  };

  const toggleCourse = (id: string) => setExpandedCourses(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleChapter = (id: string) => setExpandedChapters(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const u = (key: string, val: string) => setForm(prev => ({ ...prev, [key]: val }));

  if (isLoading) return <div className="flex items-center justify-center min-h-[40vh]"><Loader2 size={24} className="text-jade-500 animate-spin" /></div>;

  return (
    <>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <h2 className="font-display text-xl font-semibold text-ink-900 tracking-tight">Content Management</h2>
        <span className="text-xs text-ink-400">{courses?.length || 0} courses</span>
        <div className="ml-auto">
          <Button variant="primary" size="sm" onClick={openCreateCourse}><Plus size={13} className="mr-1" /> New Course</Button>
        </div>
      </div>

      {/* Course List */}
      <div className="space-y-3">
        {(courses || []).map(course => (
          <div key={course.id} className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 overflow-hidden">
            {/* Course Row */}
            <div className="flex items-center gap-3 px-4 py-3.5">
              <button onClick={() => toggleCourse(course.id)} className="cursor-pointer">
                {expandedCourses.has(course.id) ? <ChevronDown size={14} className="text-ink-400" /> : <ChevronRight size={14} className="text-ink-400" />}
              </button>
              <BookOpen size={14} className="text-jade-500 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-medium text-ink-800 truncate">{course.title}</div>
                <div className="text-[10px] text-ink-400">{course.subject} · {course.grade} · {course.chapters.length} chapters</div>
              </div>
              <StatusBadge status={course.status.toLowerCase() as 'published' | 'draft'} />
              <div className="flex gap-1.5">
                <button onClick={() => openCreateChapter(course.id)} className="w-7 h-7 rounded-[var(--radius-sm)] border border-ink-200 bg-ink-0 flex items-center justify-center cursor-pointer hover:bg-jade-50" title="Add Chapter">
                  <Plus size={11} className="text-jade-600" />
                </button>
                <button onClick={() => openEditCourse(course)} className="w-7 h-7 rounded-[var(--radius-sm)] border border-ink-200 bg-ink-0 flex items-center justify-center cursor-pointer hover:bg-ink-50">
                  <Pencil size={11} className="text-ink-500" />
                </button>
                <button onClick={() => setDeleteTarget({ type: 'course', id: course.id, name: course.title })} className="w-7 h-7 rounded-[var(--radius-sm)] border border-ink-200 bg-ink-0 flex items-center justify-center cursor-pointer hover:bg-red-50">
                  <Trash2 size={11} className="text-red-500" />
                </button>
              </div>
            </div>

            {/* Chapters */}
            {expandedCourses.has(course.id) && (
              <div className="border-t border-ink-100">
                {course.chapters.length === 0 && (
                  <div className="px-8 py-4 text-xs text-ink-400 italic">No chapters yet. Click + to add one.</div>
                )}
                {course.chapters.map(ch => (
                  <div key={ch.id}>
                    {/* Chapter Row */}
                    <div className="flex items-center gap-3 px-8 py-2.5 bg-ink-50/50 border-b border-ink-50">
                      <button onClick={() => toggleChapter(ch.id)} className="cursor-pointer">
                        {expandedChapters.has(ch.id) ? <ChevronDown size={12} className="text-ink-400" /> : <ChevronRight size={12} className="text-ink-400" />}
                      </button>
                      <Layers size={12} className="text-amber-500 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <span className="text-[12px] font-medium text-ink-700">{ch.title}</span>
                        <span className="text-[10px] text-ink-400 ml-2">{ch._count.lessons} lessons</span>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => openCreateLesson(ch.id)} className="w-6 h-6 rounded border border-ink-200 bg-ink-0 flex items-center justify-center cursor-pointer hover:bg-jade-50" title="Add Lesson">
                          <Plus size={10} className="text-jade-600" />
                        </button>
                        <button onClick={() => openEditChapter(ch)} className="w-6 h-6 rounded border border-ink-200 bg-ink-0 flex items-center justify-center cursor-pointer hover:bg-ink-50">
                          <Pencil size={10} className="text-ink-500" />
                        </button>
                        <button onClick={() => setDeleteTarget({ type: 'chapter', id: ch.id, name: ch.title })} className="w-6 h-6 rounded border border-ink-200 bg-ink-0 flex items-center justify-center cursor-pointer hover:bg-red-50">
                          <Trash2 size={10} className="text-red-500" />
                        </button>
                      </div>
                    </div>

                    {/* Lessons */}
                    {expandedChapters.has(ch.id) && ch.lessons.map(lesson => (
                      <div key={lesson.id} className="flex items-center gap-3 px-12 py-2 border-b border-ink-50 hover:bg-ink-50/30">
                        <FileText size={11} className="text-blue-400 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <span className="text-[11px] text-ink-700">{lesson.title}</span>
                        </div>
                        <TypeBadge type={lesson.mediaType} />
                        <StatusBadge status={lesson.status.toLowerCase() as 'published' | 'draft'} />
                        <span className="text-[10px] text-ink-400 w-12 text-right">{Math.floor(lesson.durationSeconds / 60)}m</span>
                        <div className="flex gap-1">
                          <button onClick={() => openEditLesson(lesson)} className="w-6 h-6 rounded border border-ink-200 bg-ink-0 flex items-center justify-center cursor-pointer hover:bg-ink-50">
                            <Pencil size={10} className="text-ink-500" />
                          </button>
                          <button onClick={() => setDeleteTarget({ type: 'lesson', id: lesson.id, name: lesson.title })} className="w-6 h-6 rounded border border-ink-200 bg-ink-0 flex items-center justify-center cursor-pointer hover:bg-red-50">
                            <Trash2 size={10} className="text-red-500" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ── Course Modal ───────────────────────────────────── */}
      {(modal === 'createCourse' || modal === 'editCourse') && (
        <Modal title={modal === 'createCourse' ? 'Create Course' : 'Edit Course'} onClose={() => setModal(null)}>
          <FormField label="Title"><input className={inputCls} value={form.title} onChange={e => u('title', e.target.value)} placeholder="e.g. Science - Class 8" /></FormField>
          <div className="grid grid-cols-2 gap-3">
          <FormField label="Subject"><select className={selectCls} value={form.subject} onChange={e => u('subject', e.target.value)}>{subjectNames.map(s => <option key={s}>{s}</option>)}{!subjectNames.includes(form.subject) && form.subject && <option>{form.subject}</option>}</select></FormField>
            <FormField label="Grade"><input className={inputCls} value={form.grade} onChange={e => u('grade', e.target.value)} placeholder="e.g. Class 8, KG, Grade 1" /></FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Language"><select className={selectCls} value={form.language} onChange={e => u('language', e.target.value)}><option value="hi">Hindi</option><option value="en">English</option></select></FormField>
            <FormField label="Status"><select className={selectCls} value={form.status} onChange={e => u('status', e.target.value)}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select></FormField>
          </div>
          <FormField label="Description"><textarea className={cn(inputCls, 'h-20 resize-none')} value={form.description} onChange={e => u('description', e.target.value)} placeholder="Course description..." /></FormField>
          <div className="flex justify-end gap-2 mt-2">
            <button onClick={() => setModal(null)} className="px-4 py-2 text-xs text-ink-600 border border-ink-200 rounded-[var(--radius-md)] cursor-pointer hover:bg-ink-50">Cancel</button>
            <Button variant="primary" size="sm" onClick={saveCourse} disabled={courseMut.isPending}>{courseMut.isPending ? 'Saving...' : 'Save Course'}</Button>
          </div>
        </Modal>
      )}

      {/* ── Chapter Modal ──────────────────────────────────── */}
      {(modal === 'createChapter' || modal === 'editChapter') && (
        <Modal title={modal === 'createChapter' ? 'Add Chapter' : 'Edit Chapter'} onClose={() => setModal(null)}>
          <FormField label="Chapter Title"><input className={inputCls} value={form.title} onChange={e => u('title', e.target.value)} placeholder="e.g. Chapter 1 - Photosynthesis" /></FormField>
          <div className="flex justify-end gap-2 mt-2">
            <button onClick={() => setModal(null)} className="px-4 py-2 text-xs text-ink-600 border border-ink-200 rounded-[var(--radius-md)] cursor-pointer hover:bg-ink-50">Cancel</button>
            <Button variant="primary" size="sm" onClick={saveChapter} disabled={chapterMut.isPending}>{chapterMut.isPending ? 'Saving...' : 'Save Chapter'}</Button>
          </div>
        </Modal>
      )}

      {/* ── Lesson Modal ───────────────────────────────────── */}
      {(modal === 'createLesson' || modal === 'editLesson') && (
        <Modal title={modal === 'createLesson' ? 'Add Lesson' : 'Edit Lesson'} onClose={() => setModal(null)}>
          <FormField label="Lesson Title"><input className={inputCls} value={form.title} onChange={e => u('title', e.target.value)} placeholder="e.g. Full Video Lecture" /></FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Media Type"><select className={selectCls} value={form.mediaType} onChange={e => u('mediaType', e.target.value)}>{MEDIA_TYPES.map(t => <option key={t}>{t}</option>)}</select></FormField>
            <FormField label="Status"><select className={selectCls} value={form.status} onChange={e => u('status', e.target.value)}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select></FormField>
          </div>
          <FormField label="Media URL"><input className={inputCls} value={form.mediaUrl} onChange={e => u('mediaUrl', e.target.value)} placeholder="https://cdn.example.com/video.mp4" /></FormField>
          <FormField label="Duration (seconds)"><input className={inputCls} type="number" value={form.durationSeconds} onChange={e => u('durationSeconds', e.target.value)} /></FormField>
          <FormField label="Description"><textarea className={cn(inputCls, 'h-16 resize-none')} value={form.description} onChange={e => u('description', e.target.value)} /></FormField>
          <FormField label="Key Points (one per line)"><textarea className={cn(inputCls, 'h-20 resize-none')} value={form.keyPoints} onChange={e => u('keyPoints', e.target.value)} placeholder="Point 1&#10;Point 2" /></FormField>
          <div className="flex justify-end gap-2 mt-2">
            <button onClick={() => setModal(null)} className="px-4 py-2 text-xs text-ink-600 border border-ink-200 rounded-[var(--radius-md)] cursor-pointer hover:bg-ink-50">Cancel</button>
            <Button variant="primary" size="sm" onClick={saveLesson} disabled={lessonMut.isPending}>{lessonMut.isPending ? 'Saving...' : 'Save Lesson'}</Button>
          </div>
        </Modal>
      )}

      {/* ── Delete Confirm ─────────────────────────────────── */}
      {deleteTarget && (
        <ConfirmDialog
          message={`Are you sure you want to delete "${deleteTarget.name}"? This action cannot be undone.`}
          onConfirm={() => deleteMut.mutate({ type: deleteTarget.type, id: deleteTarget.id })}
          onCancel={() => setDeleteTarget(null)}
          loading={deleteMut.isPending}
        />
      )}
    </>
  );
}
