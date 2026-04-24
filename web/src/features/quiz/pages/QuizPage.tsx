import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import {
  ArrowLeft, Clock, CheckCircle2, XCircle, ChevronLeft, ChevronRight,
  Loader2, AlertTriangle
} from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import api from '@/lib/api';
import { useParams, useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect, useCallback } from 'react';

interface QuizQuestion {
  id: string;
  question: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation?: string;
}

interface QuizData {
  id: string;
  title: string;
  timeLimitSeconds: number;
  passPercentage: number;
  questions: QuizQuestion[];
  lesson: {
    id: string;
    title: string;
    chapter: { title: string; course: { subject: string; grade: string } };
  };
}

interface Answer {
  questionId: string;
  selectedOptionId: string;
}

export function QuizPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Map<string, string>>(new Map());
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const startTimeRef = useRef<number>(Date.now());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { data: quiz, isLoading } = useQuery<QuizData>({
    queryKey: ['quiz', quizId],
    queryFn: async () => {
      const { data: res } = await api.get(`/quiz/${quizId}`);
      return res.data;
    },
    enabled: !!quizId,
  });

  // Timer
  useEffect(() => {
    if (!quiz || submitted) return;
    const limit = quiz.timeLimitSeconds;
    if (limit <= 0) return; // no time limit

    setTimeLeft(limit);
    startTimeRef.current = Date.now();

    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const remaining = Math.max(0, limit - elapsed);
      setTimeLeft(remaining);
      if (remaining <= 0) {
        handleSubmit();
      }
    }, 1000);

    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [quiz, submitted]);

  const submitMutation = useMutation({
    mutationFn: async (payload: { answers: Answer[]; timeTakenSeconds: number }) => {
      const { data: res } = await api.post(`/quiz/${quizId}/attempt`, payload);
      return res.data;
    },
    onSuccess: (result) => {
      setSubmitted(true);
      if (timerRef.current) clearInterval(timerRef.current);
      // Navigate to results with state
      navigate(`/quiz/${quizId}/results`, { state: { result } });
    },
  });

  const handleSubmit = useCallback(() => {
    if (submitted || submitMutation.isPending) return;
    const timeTaken = Math.floor((Date.now() - startTimeRef.current) / 1000);
    const answerArray: Answer[] = [];
    answers.forEach((selectedOptionId, questionId) => {
      answerArray.push({ questionId, selectedOptionId });
    });
    submitMutation.mutate({ answers: answerArray, timeTakenSeconds: timeTaken });
  }, [answers, submitted, submitMutation]);

  const selectOption = (questionId: string, optionId: string) => {
    setAnswers((prev) => {
      const next = new Map(prev);
      next.set(questionId, optionId);
      return next;
    });
  };

  if (isLoading || !quiz) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 size={24} className="text-jade-500 animate-spin" />
      </div>
    );
  }

  const questions = quiz.questions;
  const currentQ = questions[currentIdx];
  const totalQ = questions.length;
  const answeredCount = answers.size;
  const progressPct = Math.round((answeredCount / totalQ) * 100);

  const fmtTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  return (
    <div className="flex gap-6">
      {/* Left — Question Panel */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => navigate(-1)} className="w-8 h-8 rounded-full bg-ink-0 border border-ink-200 flex items-center justify-center hover:bg-ink-50 cursor-pointer">
            <ArrowLeft size={14} className="text-ink-600" />
          </button>
          <div className="flex-1 min-w-0">
            <h2 className="font-display text-lg font-semibold text-ink-900 tracking-tight truncate">{quiz.title}</h2>
            <p className="text-[10px] text-ink-400">{quiz.lesson.chapter.course.subject} · {quiz.lesson.title}</p>
          </div>
          {timeLeft !== null && (
            <div className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold',
              timeLeft <= 60 ? 'bg-red-50 text-red-600' : timeLeft <= 120 ? 'bg-amber-50 text-amber-600' : 'bg-ink-50 text-ink-600'
            )}>
              <Clock size={13} />
              {fmtTime(timeLeft)}
            </div>
          )}
        </div>

        {/* Progress */}
        <div className="mb-5">
          <ProgressBar value={progressPct} />
          <div className="flex justify-between mt-1.5 text-[10px] text-ink-400">
            <span>{answeredCount} of {totalQ} answered</span>
            <span>{progressPct}%</span>
          </div>
        </div>

        {/* Question */}
        <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-6">
          <div className="label-mono text-ink-400 text-[9px] mb-2">Question {currentIdx + 1}</div>
          <h3 className="font-display text-xl font-semibold text-ink-900 mb-6 leading-snug">{currentQ.question}</h3>

          {/* Options */}
          <div className="space-y-3">
            {currentQ.options.map((opt, idx) => {
              const letter = String.fromCharCode(65 + idx); // A, B, C, D
              const isSelected = answers.get(currentQ.id) === opt.id;

              return (
                <button
                  key={opt.id}
                  onClick={() => selectOption(currentQ.id, opt.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-3.5 rounded-[var(--radius-md)] border transition-all cursor-pointer text-left',
                    isSelected
                      ? 'border-jade-500 bg-jade-50 ring-1 ring-jade-200'
                      : 'border-ink-200 bg-ink-0 hover:border-ink-300 hover:bg-ink-50'
                  )}
                >
                  <span className={cn(
                    'w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold flex-shrink-0',
                    isSelected ? 'bg-jade-500 text-white' : 'bg-ink-100 text-ink-500'
                  )}>
                    {letter}
                  </span>
                  <span className={cn('text-[13px]', isSelected ? 'text-jade-800 font-medium' : 'text-ink-700')}>
                    {opt.text}
                  </span>
                  {isSelected && <CheckCircle2 size={16} className="ml-auto text-jade-500" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-5">
          <button
            onClick={() => setCurrentIdx(Math.max(0, currentIdx - 1))}
            disabled={currentIdx === 0}
            className="flex items-center gap-1.5 px-4 py-2 text-[12px] text-ink-600 bg-ink-0 border border-ink-200 rounded-[var(--radius-md)] disabled:opacity-40 cursor-pointer hover:bg-ink-50"
          >
            <ChevronLeft size={14} /> Previous
          </button>

          <span className="text-[11px] text-ink-400">{currentIdx + 1} / {totalQ}</span>

          {currentIdx < totalQ - 1 ? (
            <button
              onClick={() => setCurrentIdx(currentIdx + 1)}
              className="flex items-center gap-1.5 px-4 py-2 text-[12px] text-white bg-ink-900 rounded-[var(--radius-md)] cursor-pointer hover:bg-jade-700"
            >
              Next <ChevronRight size={14} />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitMutation.isPending}
              className="flex items-center gap-1.5 px-5 py-2 text-[12px] text-white bg-jade-600 rounded-[var(--radius-md)] cursor-pointer hover:bg-jade-700 disabled:opacity-50"
            >
              {submitMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
              Submit Quiz
            </button>
          )}
        </div>

        {/* Warning for unanswered */}
        {answeredCount < totalQ && currentIdx === totalQ - 1 && (
          <div className="mt-3 flex items-center gap-2 text-[11px] text-amber-600">
            <AlertTriangle size={13} />
            {totalQ - answeredCount} question{totalQ - answeredCount > 1 ? 's' : ''} unanswered
          </div>
        )}
      </div>

      {/* Right — Navigator Sidebar */}
      <div className="hidden lg:block w-[220px] flex-shrink-0">
        <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-4 sticky top-6">
          <h4 className="text-[11px] font-semibold text-ink-600 mb-3">Question Navigator</h4>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const isAnswered = answers.has(q.id);
              const isCurrent = idx === currentIdx;

              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentIdx(idx)}
                  className={cn(
                    'w-8 h-8 rounded-[var(--radius-sm)] flex items-center justify-center text-[11px] font-semibold cursor-pointer transition-all',
                    isCurrent && 'ring-2 ring-jade-500',
                    isAnswered ? 'bg-jade-500 text-white' : 'bg-ink-50 text-ink-500 hover:bg-ink-100'
                  )}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Stats */}
          <div className="mt-4 pt-4 border-t border-ink-100 space-y-2">
            <div className="flex justify-between text-[11px]">
              <span className="text-ink-400">Answered</span>
              <span className="text-jade-600 font-semibold">{answeredCount}</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-ink-400">Remaining</span>
              <span className="text-ink-600 font-semibold">{totalQ - answeredCount}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
