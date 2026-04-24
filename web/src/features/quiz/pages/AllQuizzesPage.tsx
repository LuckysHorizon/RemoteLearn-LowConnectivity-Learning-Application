import { TopBar } from '@/components/layout/TopBar';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import { CheckSquare, Clock, Loader2, ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@/store/i18nStore';

interface QuizListItem {
  id: string;
  title: string;
  timeLimitSeconds: number;
  passPercentage: number;
  questions: unknown[];
  lesson: {
    id: string;
    title: string;
    chapter: {
      title: string;
      course: { title: string; subject: string; grade: string };
    };
  };
}

export function AllQuizzesPage() {
  const navigate = useNavigate();
  const t = useTranslation();

  const { data: quizzes, isLoading } = useQuery<QuizListItem[]>({
    queryKey: ['config', 'quizzes'],
    queryFn: async () => {
      const { data: res } = await api.get('/config/quizzes');
      return res.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <>
        <TopBar title={t.nav_quizzes} subtitle={t.common_loading} />
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 size={24} className="text-jade-500 animate-spin" />
        </div>
      </>
    );
  }

  return (
    <>
      <TopBar title={t.nav_quizzes} subtitle={`${quizzes?.length || 0} ${t.nav_quizzes}`} />

      {(quizzes || []).length === 0 ? (
        <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-12 text-center">
          <CheckSquare size={32} className="text-ink-200 mx-auto mb-3" />
          <p className="text-sm text-ink-500">No quizzes available yet.</p>
          <p className="text-xs text-ink-400 mt-1">Quizzes will appear here as your teachers create them.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(quizzes || []).map(quiz => {
            const questionCount = Array.isArray(quiz.questions) ? quiz.questions.length : 0;
            return (
              <div
                key={quiz.id}
                onClick={() => navigate(`/quiz/${quiz.id}`)}
                className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-4 hover:shadow-md transition-all cursor-pointer group"
              >
                {/* Header */}
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-9 h-9 rounded-[var(--radius-md)] bg-purple-50 flex items-center justify-center flex-shrink-0">
                    <CheckSquare size={16} className="text-purple-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[14px] font-semibold text-ink-900 leading-snug group-hover:text-jade-700 transition-colors">
                      {quiz.title}
                    </h3>
                    <p className="text-[10px] text-ink-400 mt-0.5">
                      {quiz.lesson.chapter.course.subject} · {quiz.lesson.chapter.course.grade}
                    </p>
                  </div>
                </div>

                {/* Lesson reference */}
                <p className="text-[11px] text-ink-500 mb-3 truncate">
                  {quiz.lesson.chapter.title} › {quiz.lesson.title}
                </p>

                {/* Meta badges */}
                <div className="flex items-center gap-2 mb-3 flex-wrap">
                  <Badge variant="neutral" className="text-[9px]">
                    {questionCount} {questionCount === 1 ? 'question' : 'questions'}
                  </Badge>
                  <Badge variant="neutral" className="text-[9px] flex items-center gap-1">
                    <Clock size={8} /> {Math.floor(quiz.timeLimitSeconds / 60)}m
                  </Badge>
                  <Badge variant="amber" className="text-[9px]">
                    Pass: {quiz.passPercentage}%
                  </Badge>
                </div>

                {/* CTA */}
                <div className={cn(
                  'flex items-center justify-between pt-3 border-t border-ink-100',
                )}>
                  <span className="text-[11px] text-jade-600 font-medium group-hover:text-jade-700">
                    {t.quiz_start}
                  </span>
                  <ArrowRight size={13} className="text-jade-500 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
