import { TopBar } from '@/components/layout/TopBar';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { cn } from '@/lib/utils';
import {
  BookOpen, FlaskConical, Calculator, Globe, Languages,
  Music, Atom, Landmark, PenTool, Cpu, Dumbbell, Heart, Filter, Loader2
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useNavigate } from 'react-router-dom';
import { useState, useMemo } from 'react';
import { useTranslation } from '@/store/i18nStore';

interface LessonSummary {
  id: string;
  title: string;
  mediaType: 'VIDEO' | 'PDF' | 'AUDIO';
  durationSeconds: number;
  fileSizeBytes: string;
  sequenceOrder: number;
}

interface ChapterData {
  id: string;
  title: string;
  sequenceOrder: number;
  lessons: LessonSummary[];
}

interface CourseData {
  id: string;
  title: string;
  subject: string;
  grade: string;
  language: string;
  description: string | null;
  thumbnailUrl: string | null;
  status: string;
  chapters: ChapterData[];
}

interface ProgressRecord {
  lessonId: string;
  percentage: number;
}

interface SubjectConfig {
  id: string;
  name: string;
  icon: string;
  color: string;
}

// Icon lookup for dynamic subjects
const iconMap: Record<string, React.ElementType> = {
  FlaskConical, Calculator, BookOpen, Globe, Languages,
  Music, Atom, Landmark, PenTool, Cpu, Dumbbell, Heart,
};

// Color lookup for dynamic subjects
const colorMap: Record<string, { bg: string; txt: string; badge: string }> = {
  jade: { bg: 'bg-jade-50', txt: 'text-jade-600', badge: 'bg-jade-500' },
  amber: { bg: 'bg-amber-50', txt: 'text-amber-600', badge: 'bg-amber-500' },
  blue: { bg: 'bg-blue-50', txt: 'text-blue-600', badge: 'bg-blue-500' },
  red: { bg: 'bg-red-50', txt: 'text-red-600', badge: 'bg-red-500' },
  purple: { bg: 'bg-purple-50', txt: 'text-purple-600', badge: 'bg-purple-500' },
  pink: { bg: 'bg-pink-50', txt: 'text-pink-600', badge: 'bg-pink-500' },
  teal: { bg: 'bg-teal-50', txt: 'text-teal-600', badge: 'bg-teal-500' },
  orange: { bg: 'bg-orange-50', txt: 'text-orange-600', badge: 'bg-orange-500' },
};

const defaultColors = { bg: 'bg-ink-50', txt: 'text-ink-600', badge: 'bg-ink-500' };

export function CourseCatalogPage() {
  const navigate = useNavigate();
  const [activeSubject, setActiveSubject] = useState('All');

  // Fetch subjects from config API (public, no auth needed — but we have auth on content)
  const { data: subjectConfigs } = useQuery<SubjectConfig[]>({
    queryKey: ['config', 'subjects'],
    queryFn: async () => {
      const { data: res } = await api.get('/config/subjects');
      return res.data;
    },
    staleTime: 10 * 60 * 1000,
  });

  // Build lookup maps from dynamic subjects
  const subjectLookup = useMemo(() => {
    const map: Record<string, SubjectConfig> = {};
    subjectConfigs?.forEach(s => { map[s.name] = s; });
    return map;
  }, [subjectConfigs]);

  const subjectNames = useMemo(() => ['All', ...(subjectConfigs || []).map(s => s.name)], [subjectConfigs]);

  const { data: courses, isLoading } = useQuery<CourseData[]>({
    queryKey: ['courses'],
    queryFn: async () => {
      const { data: res } = await api.get('/content/courses');
      return res.data;
    },
    staleTime: 5 * 60 * 1000,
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

  const filteredCourses = useMemo(() => {
    if (!courses) return [];
    if (activeSubject === 'All') return courses;
    return courses.filter((c) => c.subject === activeSubject);
  }, [courses, activeSubject]);

  const getCourseProgress = (course: CourseData) => {
    const allLessons = course.chapters.flatMap((ch) => ch.lessons);
    if (allLessons.length === 0) return 0;
    const completed = allLessons.filter((l) => (progressMap.get(l.id) || 0) >= 100).length;
    return Math.round((completed / allLessons.length) * 100);
  };

  const getTotalLessons = (course: CourseData) =>
    course.chapters.reduce((acc, ch) => acc + ch.lessons.length, 0);

  const getTotalDuration = (course: CourseData) => {
    const totalSec = course.chapters
      .flatMap((ch) => ch.lessons)
      .reduce((acc, l) => acc + l.durationSeconds, 0);
    const hours = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const getSubjectIcon = (subjectName: string) => {
    const config = subjectLookup[subjectName];
    return config ? (iconMap[config.icon] || BookOpen) : BookOpen;
  };

  const getSubjectColors = (subjectName: string) => {
    const config = subjectLookup[subjectName];
    return config ? (colorMap[config.color] || defaultColors) : defaultColors;
  };

  const t = useTranslation();

  if (isLoading) {
    return (
      <>
        <TopBar title={t.courses_title} subtitle={t.common_loading} />
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 size={24} className="text-jade-500 animate-spin" />
        </div>
      </>
    );
  }

  return (
    <>
      <TopBar title={t.courses_title} subtitle={`${filteredCourses.length} ${t.nav_courses}`} />

      {/* Filter Bar */}
      <div className="flex items-center gap-2 mb-6 flex-wrap">
        <Filter size={14} className="text-ink-400 mr-1" />
        {subjectNames.map((subj) => (
          <button
            key={subj}
            onClick={() => setActiveSubject(subj)}
            className={cn(
              'px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all cursor-pointer',
              activeSubject === subj
                ? 'bg-ink-900 text-white'
                : 'bg-ink-0 border border-ink-200 text-ink-600 hover:bg-ink-50'
            )}
          >
            {subj}
          </button>
        ))}
      </div>

      {/* Course Grid */}
      {filteredCourses.length === 0 ? (
        <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-12 text-center">
          <p className="text-sm text-ink-500">{t.courses_no_results}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCourses.map((course) => {
            const colors = getSubjectColors(course.subject);
            const Icon = getSubjectIcon(course.subject);
            const prog = getCourseProgress(course);
            const lessonCount = getTotalLessons(course);
            const duration = getTotalDuration(course);

            return (
              <div
                key={course.id}
                onClick={() => navigate(`/courses/${course.id}`)}
                className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 overflow-hidden hover:shadow-md transition-shadow cursor-pointer group"
              >
                {/* Thumbnail / Icon header */}
                <div className={cn('h-[120px] flex items-center justify-center relative', colors.bg)}>
                  <Icon size={40} className={cn(colors.txt, 'opacity-30')} />
                  <span className={cn(
                    'absolute top-3 left-3 text-[10px] font-semibold text-white px-2.5 py-1 rounded-full',
                    colors.badge
                  )}>
                    {course.subject}
                  </span>
                  {prog > 0 && (
                    <span className="absolute top-3 right-3 text-[10px] font-medium text-jade-700 bg-jade-50 border border-jade-100 px-2 py-0.5 rounded-full">
                      {prog}% done
                    </span>
                  )}
                </div>

                {/* Card body */}
                <div className="p-4">
                  <h3 className="font-display text-[15px] font-semibold text-ink-900 leading-snug mb-1 group-hover:text-jade-700 transition-colors">
                    {course.title}
                  </h3>
                  <p className="text-[11px] text-ink-400 mb-3">
                    {course.grade} · {course.language === 'hi' ? 'Hindi' : 'English'} · {course.chapters.length} {t.courses_chapters} · {lessonCount} {t.courses_lessons}
                  </p>

                  {course.description && (
                    <p className="text-xs text-ink-500 mb-3 line-clamp-2">{course.description}</p>
                  )}

                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] text-ink-400">{duration} total</span>
                    <Badge variant={prog > 0 ? 'jade' : 'neutral'} className="text-[9px]">
                      {prog > 0 ? `${prog}%` : 'Not started'}
                    </Badge>
                  </div>
                  <ProgressBar value={prog} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
