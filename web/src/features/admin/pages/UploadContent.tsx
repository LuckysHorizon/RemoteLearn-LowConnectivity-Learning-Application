import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import {
  Upload, FileVideo, FileText, Music, Check, Loader2,
  ChevronDown, Link2, Plus, X
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { useState, useRef } from 'react';

interface CourseOption {
  id: string; title: string; subject: string; grade: string;
  chapters: { id: string; title: string }[];
}

interface SubjectOption { id: string; name: string; }

const STATUSES = ['DRAFT', 'PUBLISHED'];
const inputCls = 'w-full border border-ink-200 rounded-[var(--radius-md)] px-3 py-2 text-[13px] text-ink-800 bg-ink-0 focus:border-jade-500 focus:outline-none';

function detectMediaType(filename: string): 'VIDEO' | 'PDF' | 'AUDIO' {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  if (['mp4', 'webm', 'mov', 'avi', 'mkv'].includes(ext)) return 'VIDEO';
  if (['pdf'].includes(ext)) return 'PDF';
  if (['mp3', 'wav', 'ogg', 'm4a', 'aac'].includes(ext)) return 'AUDIO';
  return 'VIDEO';
}

const mediaIcon = { VIDEO: FileVideo, PDF: FileText, AUDIO: Music };

export function UploadContent() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);

  // Form state
  const [courseId, setCourseId] = useState('');
  const [chapterId, setChapterId] = useState('');
  const [newChapterTitle, setNewChapterTitle] = useState('');
  const [showNewChapter, setShowNewChapter] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState<'VIDEO' | 'PDF' | 'AUDIO'>('VIDEO');
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [keyPoints, setKeyPoints] = useState('');
  const [status, setStatus] = useState('DRAFT');
  const [success, setSuccess] = useState(false);

  // New course inline creation
  const [showNewCourse, setShowNewCourse] = useState(false);
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseSubject, setNewCourseSubject] = useState('');
  const [newCourseGrade, setNewCourseGrade] = useState('');

  const { data: courses } = useQuery<CourseOption[]>({
    queryKey: ['admin', 'courses'],
    queryFn: async () => { const { data: r } = await api.get('/admin/courses'); return r.data; },
  });

  const { data: subjectList } = useQuery<SubjectOption[]>({
    queryKey: ['admin', 'subjects'],
    queryFn: async () => { const { data: r } = await api.get('/admin/subjects'); return r.data; },
  });

  const selectedCourse = (courses || []).find(c => c.id === courseId);
  const chapters = selectedCourse?.chapters || [];

  // Create course mutation
  const createCourseMut = useMutation({
    mutationFn: async () => {
      const { data: r } = await api.post('/admin/courses', {
        title: newCourseTitle, subject: newCourseSubject, grade: newCourseGrade, status: 'DRAFT',
      });
      return r.data;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['admin', 'courses'] });
      setCourseId(data.id);
      setShowNewCourse(false);
      setNewCourseTitle(''); setNewCourseSubject(''); setNewCourseGrade('');
    },
  });

  // Create chapter mutation
  const createChapterMut = useMutation({
    mutationFn: async () => {
      const { data: r } = await api.post('/admin/chapters', { courseId, title: newChapterTitle });
      return r.data;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['admin', 'courses'] });
      setChapterId(data.id);
      setShowNewChapter(false);
      setNewChapterTitle('');
    },
  });

  // Create lesson mutation
  const lessonMut = useMutation({
    mutationFn: async () => {
      const kp = keyPoints ? keyPoints.split('\n').filter(Boolean) : [];
      return api.post('/admin/lessons', {
        chapterId, title, description: description || null,
        mediaType, mediaUrl, durationSeconds, keyPoints: kp, status,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'courses'] });
      qc.invalidateQueries({ queryKey: ['dashboard', 'admin'] });
      setSuccess(true);
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const detected = detectMediaType(file.name);
    setMediaType(detected);
    if (!title) setTitle(file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '));
  };

  const handleSubmit = () => {
    if (!chapterId || !title || !mediaUrl) return;
    lessonMut.mutate();
  };

  const resetForm = () => {
    setCourseId(''); setChapterId(''); setTitle(''); setDescription('');
    setMediaUrl(''); setMediaType('VIDEO'); setDurationSeconds(0);
    setKeyPoints(''); setStatus('DRAFT'); setSuccess(false);
  };

  const MIcon = mediaIcon[mediaType];

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <div className="w-14 h-14 rounded-full bg-jade-50 flex items-center justify-center">
          <Check size={24} className="text-jade-600" />
        </div>
        <h3 className="font-display text-lg font-semibold text-ink-900">Lesson Created!</h3>
        <p className="text-sm text-ink-400">The lesson has been added successfully.</p>
        <div className="flex gap-3">
          <Button variant="secondary" size="sm" onClick={resetForm}>Upload Another</Button>
          <Button variant="primary" size="sm" onClick={() => navigate('/admin/content')}>Go to Content</Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center gap-3 mb-6">
        <Upload size={18} className="text-jade-500" />
        <h2 className="font-display text-xl font-semibold text-ink-900 tracking-tight">Upload Content</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Form */}
        <div className="lg:col-span-2 space-y-5">
          {/* Course Selection */}
          <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-5">
            <h4 className="text-[13px] font-semibold text-ink-800 mb-3 flex items-center gap-2">
              <ChevronDown size={13} className="text-ink-400" /> Location
            </h4>

            {!showNewCourse ? (
              <div className="mb-3">
                <label className="text-xs font-medium text-ink-600 block mb-1.5">Course</label>
                <div className="flex gap-2">
                  <select className={cn(inputCls, 'flex-1')} value={courseId} onChange={e => { setCourseId(e.target.value); setChapterId(''); }}>
                    <option value="">Select a course...</option>
                    {(courses || []).map(c => <option key={c.id} value={c.id}>{c.title} ({c.subject} · {c.grade})</option>)}
                  </select>
                  <button onClick={() => setShowNewCourse(true)} className="px-3 py-2 text-[11px] text-jade-600 border border-jade-200 rounded-[var(--radius-md)] cursor-pointer hover:bg-jade-50 whitespace-nowrap">
                    <Plus size={11} className="inline mr-1" />New
                  </button>
                </div>
              </div>
            ) : (
              <div className="mb-3 p-3 border border-jade-200 rounded-[var(--radius-md)] bg-jade-50/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-jade-700">New Course</span>
                  <button onClick={() => setShowNewCourse(false)} className="cursor-pointer"><X size={12} className="text-ink-400" /></button>
                </div>
                <input className={cn(inputCls, 'mb-2')} value={newCourseTitle} onChange={e => setNewCourseTitle(e.target.value)} placeholder="Course title" />
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <select className={inputCls} value={newCourseSubject} onChange={e => setNewCourseSubject(e.target.value)}>
                    <option value="">Subject...</option>
                    {(subjectList || []).map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                  </select>
                  <input className={inputCls} value={newCourseGrade} onChange={e => setNewCourseGrade(e.target.value)} placeholder="e.g. Class 8" />
                </div>
                <Button variant="primary" size="sm" onClick={() => createCourseMut.mutate()} disabled={createCourseMut.isPending || !newCourseTitle}>
                  {createCourseMut.isPending ? 'Creating...' : 'Create Course'}
                </Button>
              </div>
            )}

            {courseId && !showNewChapter && (
              <div>
                <label className="text-xs font-medium text-ink-600 block mb-1.5">Chapter</label>
                <div className="flex gap-2">
                  <select className={cn(inputCls, 'flex-1')} value={chapterId} onChange={e => setChapterId(e.target.value)}>
                    <option value="">Select a chapter...</option>
                    {chapters.map(ch => <option key={ch.id} value={ch.id}>{ch.title}</option>)}
                  </select>
                  <button onClick={() => setShowNewChapter(true)} className="px-3 py-2 text-[11px] text-jade-600 border border-jade-200 rounded-[var(--radius-md)] cursor-pointer hover:bg-jade-50 whitespace-nowrap">
                    <Plus size={11} className="inline mr-1" />New
                  </button>
                </div>
              </div>
            )}

            {courseId && showNewChapter && (
              <div className="p-3 border border-jade-200 rounded-[var(--radius-md)] bg-jade-50/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-jade-700">New Chapter</span>
                  <button onClick={() => setShowNewChapter(false)} className="cursor-pointer"><X size={12} className="text-ink-400" /></button>
                </div>
                <input className={cn(inputCls, 'mb-2')} value={newChapterTitle} onChange={e => setNewChapterTitle(e.target.value)} placeholder="Chapter title" />
                <Button variant="primary" size="sm" onClick={() => createChapterMut.mutate()} disabled={createChapterMut.isPending || !newChapterTitle}>
                  {createChapterMut.isPending ? 'Creating...' : 'Create Chapter'}
                </Button>
              </div>
            )}
          </div>

          {/* Lesson Details */}
          <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-5">
            <h4 className="text-[13px] font-semibold text-ink-800 mb-3">Lesson Details</h4>

            <div className="mb-3">
              <label className="text-xs font-medium text-ink-600 block mb-1.5">Title</label>
              <input className={inputCls} value={title} onChange={e => setTitle(e.target.value)} placeholder="Lesson title" />
            </div>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="text-xs font-medium text-ink-600 block mb-1.5">Media Type</label>
                <select className={inputCls} value={mediaType} onChange={e => setMediaType(e.target.value as 'VIDEO' | 'PDF' | 'AUDIO')}>
                  <option value="VIDEO">Video</option>
                  <option value="PDF">PDF</option>
                  <option value="AUDIO">Audio</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-ink-600 block mb-1.5">Status</label>
                <select className={inputCls} value={status} onChange={e => setStatus(e.target.value)}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div className="mb-3">
              <label className="text-xs font-medium text-ink-600 block mb-1.5">Media URL</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Link2 size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                  <input className={cn(inputCls, 'pl-8')} value={mediaUrl} onChange={e => setMediaUrl(e.target.value)} placeholder="https://cdn.example.com/video.mp4" />
                </div>
                <input ref={fileRef} type="file" className="hidden" accept="video/*,audio/*,.pdf" onChange={handleFileSelect} />
                <button onClick={() => fileRef.current?.click()} className="px-3 py-2 text-[11px] text-ink-600 border border-ink-200 rounded-[var(--radius-md)] cursor-pointer hover:bg-ink-50 whitespace-nowrap">
                  Browse File
                </button>
              </div>
              <p className="text-[10px] text-ink-400 mt-1">Paste CDN/Supabase URL or select file to auto-detect type</p>
            </div>

            <div className="mb-3">
              <label className="text-xs font-medium text-ink-600 block mb-1.5">Duration (seconds)</label>
              <input className={inputCls} type="number" value={durationSeconds} onChange={e => setDurationSeconds(Number(e.target.value))} />
            </div>

            <div className="mb-3">
              <label className="text-xs font-medium text-ink-600 block mb-1.5">Description</label>
              <textarea className={cn(inputCls, 'h-16 resize-none')} value={description} onChange={e => setDescription(e.target.value)} placeholder="Optional description..." />
            </div>

            <div className="mb-4">
              <label className="text-xs font-medium text-ink-600 block mb-1.5">Key Points (one per line)</label>
              <textarea className={cn(inputCls, 'h-20 resize-none')} value={keyPoints} onChange={e => setKeyPoints(e.target.value)} placeholder="Point 1&#10;Point 2" />
            </div>

            <Button variant="primary" size="sm" onClick={handleSubmit} disabled={lessonMut.isPending || !chapterId || !title || !mediaUrl} fullWidth>
              {lessonMut.isPending ? <><Loader2 size={13} className="animate-spin mr-1" /> Creating...</> : 'Create Lesson'}
            </Button>
          </div>
        </div>

        {/* Right: Preview */}
        <div className="lg:col-span-1">
          <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-5 sticky top-6">
            <h4 className="text-[13px] font-semibold text-ink-800 mb-4">Preview</h4>

            <div className={cn('w-full aspect-video rounded-[var(--radius-md)] flex items-center justify-center mb-4', mediaType === 'VIDEO' ? 'bg-blue-50' : mediaType === 'PDF' ? 'bg-red-50' : 'bg-amber-50')}>
              <MIcon size={32} className={mediaType === 'VIDEO' ? 'text-blue-400' : mediaType === 'PDF' ? 'text-red-400' : 'text-amber-400'} />
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-ink-400">Title</span>
                <span className="text-ink-700 font-medium truncate ml-4 text-right">{title || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-400">Course</span>
                <span className="text-ink-700 truncate ml-4 text-right">{selectedCourse?.title || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-400">Chapter</span>
                <span className="text-ink-700 truncate ml-4 text-right">{chapters.find(c => c.id === chapterId)?.title || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-400">Type</span>
                <span className="text-ink-700">{mediaType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-400">Duration</span>
                <span className="text-ink-700">{durationSeconds > 0 ? `${Math.floor(durationSeconds / 60)}m ${durationSeconds % 60}s` : '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-400">Status</span>
                <span className={cn('font-medium', status === 'PUBLISHED' ? 'text-jade-600' : 'text-amber-600')}>{status}</span>
              </div>
            </div>

            {mediaUrl && (
              <div className="mt-4 p-2.5 bg-ink-50 rounded-[var(--radius-sm)]">
                <span className="text-[10px] text-ink-400 block mb-0.5">Media URL</span>
                <span className="text-[10px] text-ink-600 break-all">{mediaUrl}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
