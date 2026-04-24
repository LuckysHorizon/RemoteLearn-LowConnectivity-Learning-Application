import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import {
  Plus, Pencil, Trash2, X, Loader2, CheckSquare, AlertTriangle
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useState } from 'react';

// ── Types ──────────────────────────────────────────────────────
interface QuizOption { id: string; text: string; }
interface QuizQuestion { id: string; question: string; options: QuizOption[]; correctOptionId: string; explanation?: string; }
interface QuizRow {
  id: string; title: string; timeLimitSeconds: number; passPercentage: number;
  questions: QuizQuestion[];
  lesson: { title: string; chapter: { title: string; course: { subject: string; grade: string } } };
  _count: { attempts: number };
}
interface LessonOption {
  id: string; title: string; mediaType: string; status: string;
  chapter: { title: string; course: { title: string; subject: string } };
}

const inputCls = 'w-full border border-ink-200 rounded-[var(--radius-md)] px-3 py-2 text-[13px] text-ink-800 bg-ink-0 focus:border-jade-500 focus:outline-none';

function genId() { return `q${Date.now()}_${Math.random().toString(36).slice(2, 7)}`; }
function genOptionId() { return `o${Date.now()}_${Math.random().toString(36).slice(2, 7)}`; }

function emptyQuestion(): QuizQuestion {
  return { id: genId(), question: '', options: [
    { id: genOptionId(), text: '' }, { id: genOptionId(), text: '' },
    { id: genOptionId(), text: '' }, { id: genOptionId(), text: '' },
  ], correctOptionId: '', explanation: '' };
}

// ── Delete Confirmation ─────────────────────────────────────────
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

// ═══════════════════════════════════════════════════════════════
export function QuizManagement() {
  const qc = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editQuiz, setEditQuiz] = useState<QuizRow | null>(null);
  const [deleteId, setDeleteId] = useState<{ id: string; name: string } | null>(null);

  // Form state
  const [formTitle, setFormTitle] = useState('');
  const [formLessonId, setFormLessonId] = useState('');
  const [formTimeLimit, setFormTimeLimit] = useState(600);
  const [formPassPct, setFormPassPct] = useState(60);
  const [formQuestions, setFormQuestions] = useState<QuizQuestion[]>([emptyQuestion()]);

  const { data: quizzes, isLoading } = useQuery<QuizRow[]>({
    queryKey: ['admin', 'quizzes'],
    queryFn: async () => { const { data: r } = await api.get('/admin/quizzes'); return r.data; },
  });

  const { data: lessonOptions } = useQuery<LessonOption[]>({
    queryKey: ['admin', 'lessons'],
    queryFn: async () => { const { data: r } = await api.get('/admin/lessons'); return r.data; },
  });

  const saveMut = useMutation({
    mutationFn: async () => {
      const body = { lessonId: formLessonId, title: formTitle, timeLimitSeconds: formTimeLimit, passPercentage: formPassPct, questions: formQuestions };
      if (editQuiz) return api.put(`/admin/quizzes/${editQuiz.id}`, body);
      return api.post('/admin/quizzes', body);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'quizzes'] }); closeModal(); },
  });

  const deleteMut = useMutation({
    mutationFn: async (id: string) => api.delete(`/admin/quizzes/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'quizzes'] }); setDeleteId(null); },
  });

  const openCreate = () => {
    setEditQuiz(null);
    setFormTitle(''); setFormLessonId(''); setFormTimeLimit(600); setFormPassPct(60);
    setFormQuestions([emptyQuestion()]);
    setShowModal(true);
  };

  const openEdit = (q: QuizRow) => {
    setEditQuiz(q);
    setFormTitle(q.title); setFormLessonId(''); setFormTimeLimit(q.timeLimitSeconds); setFormPassPct(q.passPercentage);
    setFormQuestions(q.questions.length > 0 ? q.questions : [emptyQuestion()]);
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditQuiz(null); };

  const addQuestion = () => setFormQuestions(prev => [...prev, emptyQuestion()]);
  const removeQuestion = (idx: number) => setFormQuestions(prev => prev.filter((_, i) => i !== idx));

  const updateQuestion = (idx: number, field: string, value: string) => {
    setFormQuestions(prev => prev.map((q, i) => i === idx ? { ...q, [field]: value } : q));
  };

  const updateOption = (qIdx: number, oIdx: number, text: string) => {
    setFormQuestions(prev => prev.map((q, i) => {
      if (i !== qIdx) return q;
      const opts = q.options.map((o, j) => j === oIdx ? { ...o, text } : o);
      return { ...q, options: opts };
    }));
  };

  const setCorrectOption = (qIdx: number, optionId: string) => {
    setFormQuestions(prev => prev.map((q, i) => i === qIdx ? { ...q, correctOptionId: optionId } : q));
  };

  if (isLoading) return <div className="flex items-center justify-center min-h-[40vh]"><Loader2 size={24} className="text-jade-500 animate-spin" /></div>;

  return (
    <>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <h2 className="font-display text-xl font-semibold text-ink-900 tracking-tight">Quiz Management</h2>
        <span className="text-xs text-ink-400">{quizzes?.length || 0} quizzes</span>
        <div className="ml-auto">
          <Button variant="primary" size="sm" onClick={openCreate}><Plus size={13} className="mr-1" /> New Quiz</Button>
        </div>
      </div>

      {/* Quiz Table */}
      <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 overflow-hidden">
        {(quizzes || []).length === 0 ? (
          <div className="p-8 text-center text-sm text-ink-400">No quizzes yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-ink-50">
                  {['Quiz Title', 'Subject', 'Lesson', 'Questions', 'Time', 'Attempts', 'Actions'].map(h => (
                    <th key={h} className="label-mono text-ink-400 text-[9px] px-4 py-2.5 text-left border-b border-ink-100">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(quizzes || []).map(q => (
                  <tr key={q.id} className="hover:bg-ink-50 transition-colors">
                    <td className="px-4 py-3 text-xs font-medium text-ink-800 border-b border-ink-100">{q.title}</td>
                    <td className="px-4 py-3 text-xs text-ink-600 border-b border-ink-100">{q.lesson.chapter.course.subject}</td>
                    <td className="px-4 py-3 text-xs text-ink-600 border-b border-ink-100 max-w-[200px] truncate">{q.lesson.title}</td>
                    <td className="px-4 py-3 text-xs text-ink-600 border-b border-ink-100">{(q.questions as unknown[]).length}</td>
                    <td className="px-4 py-3 text-xs text-ink-600 border-b border-ink-100">{q.timeLimitSeconds / 60}m</td>
                    <td className="px-4 py-3 text-xs text-ink-600 border-b border-ink-100">{q._count.attempts}</td>
                    <td className="px-4 py-3 border-b border-ink-100">
                      <div className="flex gap-1.5">
                        <button onClick={() => openEdit(q)} className="w-7 h-7 rounded-[var(--radius-sm)] border border-ink-200 bg-ink-0 flex items-center justify-center cursor-pointer hover:bg-ink-50"><Pencil size={11} className="text-ink-500" /></button>
                        <button onClick={() => setDeleteId({ id: q.id, name: q.title })} className="w-7 h-7 rounded-[var(--radius-sm)] border border-ink-200 bg-ink-0 flex items-center justify-center cursor-pointer hover:bg-red-50"><Trash2 size={11} className="text-red-500" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Quiz Modal ──────────────────────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={closeModal}>
          <div className="bg-ink-0 rounded-[var(--radius-lg)] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-ink-100 sticky top-0 bg-ink-0 z-10">
              <h3 className="font-display text-[15px] font-semibold text-ink-900">{editQuiz ? 'Edit Quiz' : 'Create Quiz'}</h3>
              <button onClick={closeModal} className="w-7 h-7 rounded-full bg-ink-50 flex items-center justify-center hover:bg-ink-100 cursor-pointer"><X size={13} /></button>
            </div>

            <div className="p-5">
              {/* Quiz info */}
              <div className="mb-4">
                <label className="text-xs font-medium text-ink-600 block mb-1.5">Quiz Title</label>
                <input className={inputCls} value={formTitle} onChange={e => setFormTitle(e.target.value)} placeholder="e.g. Chapter 1 Quiz" />
              </div>

              {!editQuiz && (
                <div className="mb-4">
                  <label className="text-xs font-medium text-ink-600 block mb-1.5">Lesson</label>
                  <select className={inputCls} value={formLessonId} onChange={e => setFormLessonId(e.target.value)}>
                    <option value="">Select a lesson...</option>
                    {(lessonOptions || []).map(l => (
                      <option key={l.id} value={l.id}>{l.chapter.course.subject} › {l.chapter.title} › {l.title}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div>
                  <label className="text-xs font-medium text-ink-600 block mb-1.5">Time Limit (seconds)</label>
                  <input className={inputCls} type="number" value={formTimeLimit} onChange={e => setFormTimeLimit(Number(e.target.value))} />
                </div>
                <div>
                  <label className="text-xs font-medium text-ink-600 block mb-1.5">Pass Percentage</label>
                  <input className={inputCls} type="number" value={formPassPct} onChange={e => setFormPassPct(Number(e.target.value))} />
                </div>
              </div>

              {/* Questions Builder */}
              <div className="flex items-center gap-2 mb-3">
                <CheckSquare size={14} className="text-jade-500" />
                <h4 className="text-[13px] font-semibold text-ink-800">Questions ({formQuestions.length})</h4>
              </div>

              <div className="space-y-4">
                {formQuestions.map((q, qIdx) => (
                  <div key={q.id} className="border border-ink-200 rounded-[var(--radius-md)] p-4 bg-ink-50/50">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-[10px] font-semibold text-ink-400">Q{qIdx + 1}</span>
                      <input
                        className={cn(inputCls, 'flex-1')}
                        value={q.question}
                        onChange={e => updateQuestion(qIdx, 'question', e.target.value)}
                        placeholder="Enter question text..."
                      />
                      {formQuestions.length > 1 && (
                        <button onClick={() => removeQuestion(qIdx)} className="w-6 h-6 rounded border border-red-200 flex items-center justify-center cursor-pointer hover:bg-red-50">
                          <Trash2 size={10} className="text-red-500" />
                        </button>
                      )}
                    </div>

                    {/* Options */}
                    <div className="space-y-2 mb-3">
                      {q.options.map((opt, oIdx) => (
                        <div key={opt.id} className="flex items-center gap-2">
                          <button
                            onClick={() => setCorrectOption(qIdx, opt.id)}
                            className={cn(
                              'w-5 h-5 rounded-full border-2 flex items-center justify-center cursor-pointer flex-shrink-0',
                              q.correctOptionId === opt.id ? 'border-jade-500 bg-jade-500' : 'border-ink-300 hover:border-jade-400'
                            )}
                          >
                            {q.correctOptionId === opt.id && <div className="w-2 h-2 rounded-full bg-white" />}
                          </button>
                          <span className="text-[10px] text-ink-400 w-3">{String.fromCharCode(65 + oIdx)}</span>
                          <input
                            className={cn(inputCls, 'flex-1 text-[12px]')}
                            value={opt.text}
                            onChange={e => updateOption(qIdx, oIdx, e.target.value)}
                            placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                          />
                        </div>
                      ))}
                    </div>

                    {!q.correctOptionId && (
                      <div className="flex items-center gap-1 text-[10px] text-amber-600">
                        <AlertTriangle size={10} /> Select the correct answer
                      </div>
                    )}

                    {/* Explanation */}
                    <div className="mt-2">
                      <input
                        className={cn(inputCls, 'text-[11px]')}
                        value={q.explanation || ''}
                        onChange={e => updateQuestion(qIdx, 'explanation', e.target.value)}
                        placeholder="Explanation (shown after quiz)"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button onClick={addQuestion} className="mt-3 flex items-center gap-1.5 text-[12px] text-jade-600 font-medium cursor-pointer hover:text-jade-700">
                <Plus size={13} /> Add Question
              </button>

              {/* Actions */}
              <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-ink-100">
                <button onClick={closeModal} className="px-4 py-2 text-xs text-ink-600 border border-ink-200 rounded-[var(--radius-md)] cursor-pointer hover:bg-ink-50">Cancel</button>
                <Button variant="primary" size="sm" onClick={() => saveMut.mutate()} disabled={saveMut.isPending}>
                  {saveMut.isPending ? 'Saving...' : editQuiz ? 'Update Quiz' : 'Create Quiz'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <ConfirmDialog
          message={`Delete quiz "${deleteId.name}"? All attempts will also be deleted.`}
          onConfirm={() => deleteMut.mutate(deleteId.id)}
          onCancel={() => setDeleteId(null)}
          loading={deleteMut.isPending}
        />
      )}
    </>
  );
}
