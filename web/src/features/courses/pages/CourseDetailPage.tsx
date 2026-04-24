import { TopBar } from '@/components/layout/TopBar';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import {
  Play, FileText, Mic, ChevronDown, ChevronRight, CheckCircle2,
  Clock, BookOpen, FlaskConical, Calculator, Globe, Loader2, ArrowLeft
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useParams, useNavigate } from 'react-router-dom';
import { useState, useMemo } from 'react';

interface LessonDetail {
  id: string;
  title: string;
  description: string | null;
  mediaType: 'VIDEO' | 'PDF' | 'AUDIO';
  durationSeconds: number;
  fileSizeBytes: string;
  sequenceOrder: number;
  status: string;
  quizzes: { id: string; title: string }[];
}

interface ChapterDetail {
  id: string;
  title: string;
  sequenceOrder: number;
  lessons: LessonDetail[];
}

interface CourseDetail {
  id: string;
  title: string;
  subject: string;
  grade: string;
  language: string;
  description: string | null;
  chapters: ChapterDetail[];
}

interface ProgressRecord {
  lessonId: string;
  percentage: number;
}

const mediaIcons: Record<string, typeof Play> = {
  VIDEO: Play,
  PDF: FileText,
  AUDIO: Mic,
};

const mediaLabels: Record<string, string> = {
  VIDEO: 'Video',
  PDF: 'Document',
  AUDIO: 'Audio',
};

const subjectIcons: Record<string, typeof FlaskConical> = {
  Science: FlaskConical,
  Mathematics: Calculator,
  Hindi: BookOpen,
  'Social Studies': Globe,
};

const subjectColors: Record<string, { bg: string; txt: string }> = {
  Science: { bg: 'bg-jade-50', txt: 'text-jade-600' },
  Mathematics: { bg: 'bg-amber-50', txt: 'text-amber-600' },
  Hindi: { bg: 'bg-blue-50', txt: 'text-blue-600' },
  'Social Studies': { bg: 'bg-red-50', txt: 'text-red-600' },
};

function formatDuration(seconds: number) {
  if (seconds === 0) return '';
  const mins = Math.floor(seconds / 60);
  return mins > 0 ? `${mins} min` : `${seconds}s`;
}

export function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set());

  const { data: course, isLoading } = useQuery<CourseDetail>({
    queryKey: ['course', courseId],
    queryFn: async () => {
      const { data: res } = await api.get(`/content/courses/${courseId}`);
      return res.data;
    },
    enabled: !!courseId,
  });

  const { data: progress } = useQuery<ProgressRecord[]>({
    queryKey: ['progress'],
    queryFn: async () => {
      const { data: res } = await api.get('/progress');
      return res.data;
    },
    staleTime: 2 * 60 * 1000,
  });

  const progressMap = useMemo(() => {
    const map = new Map<string, number>();
    progress?.forEach((p) => map.set(p.lessonId, p.percentage));
    return map;
  }, [progress]);

  // Auto-expand first chapter on load
  useMemo(() => {
    if (course && expandedChapters.size === 0) {
      const firstChapter = course.chapters[0];
      if (firstChapter) {
        setExpandedChapters(new Set([firstChapter.id]));
      }
    }
  }, [course]);

  const toggleChapter = (chapterId: string) => {
    setExpandedChapters((prev) => {
      const next = new Set(prev);
      if (next.has(chapterId)) next.delete(chapterId);
      else next.add(chapterId);
      return next;
    });
  };

  if (isLoading || !course) {
    return (
      <>
        <TopBar title="Course" />
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 size={24} className="text-jade-500 animate-spin" />
        </div>
      </>
    );
  }

  const allLessons = course.chapters.flatMap((ch) => ch.lessons);
  const totalLessons = allLessons.length;
  const completedLessons = allLessons.filter((l) => (progressMap.get(l.id) || 0) >= 100).length;
  const overallProgress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const colors = subjectColors[course.subject] || { bg: 'bg-ink-50', txt: 'text-ink-600' };
  const Icon = subjectIcons[course.subject] || BookOpen;

  return (
    <>
      {/* Back + TopBar */}
      <div className="flex items-center gap-3 mb-5">
        <button onClick={() => navigate('/courses')} className="w-8 h-8 rounded-full bg-ink-0 border border-ink-200 flex items-center justify-center hover:bg-ink-50 cursor-pointer">
          <ArrowLeft size={14} className="text-ink-600" />
        </button>
        <div className="flex-1">
          <h2 className="font-display text-xl font-semibold text-ink-900 tracking-tight">{course.title}</h2>
          <p className="text-xs text-ink-400 mt-0.5">{course.grade} · {course.language === 'hi' ? 'Hindi' : 'English'} medium</p>
        </div>
      </div>

      {/* Course Header Card */}
      <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-5 mb-6">
        <div className="flex items-start gap-4">
          <div className={cn('w-14 h-14 rounded-[var(--radius-md)] flex items-center justify-center flex-shrink-0', colors.bg)}>
            <Icon size={26} className={colors.txt} />
          </div>
          <div className="flex-1 min-w-0">
            {course.description && (
              <p className="text-xs text-ink-600 leading-relaxed mb-3">{course.description}</p>
            )}
            <div className="flex items-center gap-4 text-[11px] text-ink-400 mb-3">
              <span>{course.chapters.length} chapters</span>
              <span>{totalLessons} lessons</span>
              <span>{completedLessons} completed</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <ProgressBar value={overallProgress} />
              </div>
              <span className="font-display text-lg font-semibold text-ink-900">{overallProgress}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Chapters */}
      <h4 className="label-mono text-ink-400 mb-3 text-[11px]">Chapters ({course.chapters.length})</h4>

      <div className="space-y-2.5">
        {course.chapters.map((chapter, chIdx) => {
          const isExpanded = expandedChapters.has(chapter.id);
          const chapterLessons = chapter.lessons;
          const chCompleted = chapterLessons.filter((l) => (progressMap.get(l.id) || 0) >= 100).length;
          const chProgress = chapterLessons.length > 0 ? Math.round((chCompleted / chapterLessons.length) * 100) : 0;

          return (
            <div key={chapter.id} className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 overflow-hidden">
              {/* Chapter Header */}
              <button
                onClick={() => toggleChapter(chapter.id)}
                className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-ink-50 transition-colors cursor-pointer"
              >
                <span className="w-7 h-7 rounded-full bg-ink-100 flex items-center justify-center text-[11px] font-semibold text-ink-600 flex-shrink-0">
                  {chIdx + 1}
                </span>
                <div className="flex-1 text-left min-w-0">
                  <div className="text-[13px] font-medium text-ink-800 truncate">{chapter.title}</div>
                  <div className="text-[10px] text-ink-400 mt-0.5">
                    {chapterLessons.length} lessons · {chCompleted}/{chapterLessons.length} complete
                  </div>
                </div>
                {chProgress === 100 && (
                  <CheckCircle2 size={16} className="text-jade-500 flex-shrink-0" />
                )}
                {chProgress > 0 && chProgress < 100 && (
                  <span className="text-[10px] text-jade-600 font-medium flex-shrink-0">{chProgress}%</span>
                )}
                {isExpanded ? (
                  <ChevronDown size={14} className="text-ink-400 flex-shrink-0" />
                ) : (
                  <ChevronRight size={14} className="text-ink-400 flex-shrink-0" />
                )}
              </button>

              {/* Lesson List */}
              {isExpanded && (
                <div className="border-t border-ink-100">
                  {chapterLessons.map((lesson, lIdx) => {
                    const LessonIcon = mediaIcons[lesson.mediaType] || Play;
                    const lessonProg = progressMap.get(lesson.id) || 0;
                    const isComplete = lessonProg >= 100;

                    return (
                      <div
                        key={lesson.id}
                        onClick={() => navigate(`/lesson/${lesson.id}`)}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-ink-50 transition-colors cursor-pointer border-b border-ink-50 last:border-b-0"
                      >
                        <div className={cn(
                          'w-8 h-8 rounded-[var(--radius-sm)] flex items-center justify-center flex-shrink-0',
                          isComplete ? 'bg-jade-50' : 'bg-ink-50'
                        )}>
                          {isComplete ? (
                            <CheckCircle2 size={14} className="text-jade-500" />
                          ) : (
                            <LessonIcon size={14} className="text-ink-400" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="text-[12.5px] font-medium text-ink-800 truncate">
                            {lIdx + 1}. {lesson.title}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Badge variant="neutral" className="text-[8px]">
                              {mediaLabels[lesson.mediaType]}
                            </Badge>
                            {lesson.durationSeconds > 0 && (
                              <span className="text-[10px] text-ink-400 flex items-center gap-0.5">
                                <Clock size={9} /> {formatDuration(lesson.durationSeconds)}
                              </span>
                            )}
                          </div>
                        </div>

                        {lessonProg > 0 && lessonProg < 100 && (
                          <div className="w-12 flex-shrink-0">
                            <ProgressBar value={lessonProg} />
                            <span className="text-[9px] text-ink-400 mt-0.5 block text-right">{lessonProg}%</span>
                          </div>
                        )}

                        {(lesson.quizzes?.length ?? 0) > 0 && (
                          <Badge variant="jade" className="text-[8px] flex-shrink-0">Quiz</Badge>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
