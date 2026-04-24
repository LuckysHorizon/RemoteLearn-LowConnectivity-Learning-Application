import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import {
  ArrowLeft, CheckCircle2, XCircle, Clock, RotateCcw, ChevronRight,
  ChevronDown, Trophy
} from 'lucide-react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';

interface QuizQuestion {
  id: string;
  question: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation?: string;
}

interface ScoredAnswer {
  questionId: string;
  selectedOptionId: string;
  isCorrect: boolean;
}

interface QuizResult {
  id: string;
  scorePercentage: number;
  timeTakenSeconds: number;
  correctCount: number;
  totalQuestions: number;
  answers: ScoredAnswer[];
  questions: QuizQuestion[];
}

function ScoreDonut({ percentage }: { percentage: number }) {
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;
  const color = percentage >= 80 ? '#2d9966' : percentage >= 50 ? '#d97706' : '#dc2626';

  return (
    <div className="relative w-[160px] h-[160px]">
      <svg width="160" height="160" viewBox="0 0 160 160" className="transform -rotate-90">
        <circle cx="80" cy="80" r={radius} fill="none" stroke="#e8eaf0" strokeWidth="10" />
        <circle
          cx="80" cy="80" r={radius} fill="none" stroke={color}
          strokeWidth="10" strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-3xl font-bold text-ink-900">{percentage}%</span>
        <span className="text-[10px] text-ink-400 mt-0.5">Score</span>
      </div>
    </div>
  );
}

export function QuizResultsPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [expandedQ, setExpandedQ] = useState<Set<string>>(new Set());

  const result = location.state?.result as QuizResult | undefined;

  if (!result) {
    return (
      <div className="text-center py-20">
        <p className="text-sm text-ink-500 mb-4">No quiz result found. Please take the quiz first.</p>
        <button onClick={() => navigate(`/quiz/${quizId}`)} className="px-4 py-2 bg-ink-900 text-white text-sm rounded-[var(--radius-md)] cursor-pointer">
          Go to Quiz
        </button>
      </div>
    );
  }

  const { scorePercentage, correctCount, totalQuestions, timeTakenSeconds, answers, questions } = result;
  const wrongCount = totalQuestions - correctCount;
  const passed = scorePercentage >= 60;

  const toggleQuestion = (qId: string) => {
    setExpandedQ((prev) => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId); else next.add(qId);
      return next;
    });
  };

  const fmtTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}m ${sec}s`;
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/dashboard')} className="w-8 h-8 rounded-full bg-ink-0 border border-ink-200 flex items-center justify-center hover:bg-ink-50 cursor-pointer">
          <ArrowLeft size={14} className="text-ink-600" />
        </button>
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-900">Quiz Complete</h2>
          <p className="text-[10px] text-ink-400">Here are your results</p>
        </div>
      </div>

      {/* Score Card */}
      <div className={cn(
        'rounded-[var(--radius-lg)] border p-6 mb-6 text-center',
        passed ? 'bg-jade-50 border-jade-100' : 'bg-red-50 border-red-100'
      )}>
        <div className="flex justify-center mb-4">
          <ScoreDonut percentage={scorePercentage} />
        </div>

        <div className="flex items-center justify-center gap-2 mb-2">
          {passed ? (
            <Trophy size={18} className="text-jade-600" />
          ) : (
            <XCircle size={18} className="text-red-500" />
          )}
          <span className={cn('font-display text-lg font-semibold', passed ? 'text-jade-700' : 'text-red-700')}>
            {passed ? 'Great Job!' : 'Keep Practicing'}
          </span>
        </div>

        {/* KPI Chips */}
        <div className="flex items-center justify-center gap-3 mt-4">
          <div className="flex items-center gap-1.5 bg-jade-100 text-jade-700 px-3 py-1.5 rounded-full text-[11px] font-semibold">
            <CheckCircle2 size={12} /> {correctCount} Correct
          </div>
          <div className="flex items-center gap-1.5 bg-red-100 text-red-700 px-3 py-1.5 rounded-full text-[11px] font-semibold">
            <XCircle size={12} /> {wrongCount} Wrong
          </div>
          <div className="flex items-center gap-1.5 bg-ink-100 text-ink-600 px-3 py-1.5 rounded-full text-[11px] font-semibold">
            <Clock size={12} /> {fmtTime(timeTakenSeconds)}
          </div>
        </div>
      </div>

      {/* Per-Question Breakdown */}
      <h4 className="label-mono text-ink-400 text-[11px] mb-3">Question Breakdown</h4>

      <div className="space-y-2.5">
        {questions.map((q, idx) => {
          const studentAnswer = answers.find((a) => a.questionId === q.id);
          const isCorrect = studentAnswer?.isCorrect || false;
          const isExpanded = expandedQ.has(q.id);

          return (
            <div key={q.id} className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 overflow-hidden">
              <button
                onClick={() => toggleQuestion(q.id)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-ink-50 cursor-pointer"
              >
                <div className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0',
                  isCorrect ? 'bg-jade-50' : 'bg-red-50'
                )}>
                  {isCorrect ? <CheckCircle2 size={14} className="text-jade-500" /> : <XCircle size={14} className="text-red-500" />}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <span className="text-[12px] text-ink-800 truncate block">Q{idx + 1}. {q.question}</span>
                </div>
                <Badge variant={isCorrect ? 'jade' : 'red'} className="text-[9px]">
                  {isCorrect ? 'Correct' : 'Wrong'}
                </Badge>
                {isExpanded ? <ChevronDown size={14} className="text-ink-400" /> : <ChevronRight size={14} className="text-ink-400" />}
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 border-t border-ink-50 pt-3">
                  <div className="space-y-2 mb-3">
                    {q.options.map((opt) => {
                      const isStudentPick = studentAnswer?.selectedOptionId === opt.id;
                      const isCorrectOpt = q.correctOptionId === opt.id;

                      return (
                        <div key={opt.id} className={cn(
                          'flex items-center gap-2 px-3 py-2 rounded-[var(--radius-sm)] text-[12px]',
                          isCorrectOpt && 'bg-jade-50 border border-jade-200',
                          isStudentPick && !isCorrectOpt && 'bg-red-50 border border-red-200',
                          !isCorrectOpt && !isStudentPick && 'bg-ink-50'
                        )}>
                          {isCorrectOpt && <CheckCircle2 size={12} className="text-jade-500 flex-shrink-0" />}
                          {isStudentPick && !isCorrectOpt && <XCircle size={12} className="text-red-500 flex-shrink-0" />}
                          {!isCorrectOpt && !isStudentPick && <div className="w-3 h-3 rounded-full bg-ink-200 flex-shrink-0" />}
                          <span className={cn(
                            isCorrectOpt ? 'text-jade-700 font-medium' : isStudentPick ? 'text-red-700' : 'text-ink-500'
                          )}>
                            {opt.text}
                          </span>
                          {isCorrectOpt && <span className="ml-auto text-[9px] text-jade-500">Correct answer</span>}
                          {isStudentPick && !isCorrectOpt && <span className="ml-auto text-[9px] text-red-500">Your answer</span>}
                        </div>
                      );
                    })}
                  </div>

                  {q.explanation && (
                    <div className="bg-blue-50 border border-blue-100 rounded-[var(--radius-sm)] px-3 py-2">
                      <p className="text-[11px] text-blue-700"><strong>Explanation:</strong> {q.explanation}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* CTAs */}
      <div className="flex items-center gap-3 mt-6 pb-8">
        <button
          onClick={() => navigate(`/quiz/${quizId}`)}
          className="flex items-center gap-1.5 px-4 py-2.5 text-[12px] text-ink-600 bg-ink-0 border border-ink-200 rounded-[var(--radius-md)] cursor-pointer hover:bg-ink-50"
        >
          <RotateCcw size={13} /> Retry Quiz
        </button>
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-1.5 px-5 py-2.5 text-[12px] text-white bg-ink-900 rounded-[var(--radius-md)] cursor-pointer hover:bg-jade-700"
        >
          Continue Learning <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
