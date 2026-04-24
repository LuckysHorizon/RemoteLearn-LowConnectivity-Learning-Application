import { TopBar } from '@/components/layout/TopBar';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { cn } from '@/lib/utils';
import {
  Download, HardDrive, Play, FileText, Mic, Trash2,
  Loader2, CheckCircle2, CloudOff, FolderOpen, Wifi, WifiOff,
  AlertCircle, X, ChevronDown, ChevronRight, Settings2,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@/store/i18nStore';
import { useDownloadStore, type LessonDownloadInfo, type DownloadQuality, formatBytes } from '@/store/downloadStore';
import { useAppStore } from '@/store/appStore';

// ── Types ──────────────────────────────────────────────────────

interface AvailableLesson {
  id: string;
  title: string;
  mediaType: 'VIDEO' | 'PDF' | 'AUDIO';
  durationSeconds: number;
  fileSizeBytes: number;
  sequenceOrder: number;
}

interface AvailableChapter {
  id: string;
  title: string;
  sequenceOrder: number;
  lessons: AvailableLesson[];
}

interface AvailableCourse {
  id: string;
  title: string;
  subject: string;
  grade: string;
  chapters: AvailableChapter[];
}

type TabId = 'downloaded' | 'available' | 'settings';

const mediaIcons = { VIDEO: Play, PDF: FileText, AUDIO: Mic };
const mediaColors = {
  VIDEO: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100' },
  PDF: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-100' },
  AUDIO: { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-100' },
};

const qualityLabels: Record<DownloadQuality, { label: string; desc: string }> = {
  low: { label: 'Low (240p)', desc: 'Smallest file size' },
  medium: { label: 'Medium (360p)', desc: 'Balanced quality' },
  high: { label: 'High (720p)', desc: 'Best quality' },
};

// ── Progress Ring ──────────────────────────────────────────────

function ProgressRing({ progress, size = 28 }: { progress: number; size?: number }) {
  const r = (size - 4) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (progress / 100) * circ;
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-ink-100)" strokeWidth={3} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-jade-500)" strokeWidth={3}
        strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset} />
    </svg>
  );
}

// ── Main Page ──────────────────────────────────────────────────

export function DownloadsPage() {
  const navigate = useNavigate();
  const t = useTranslation();
  const isOnline = useAppStore((s) => s.isOnline);
  const [activeTab, setActiveTab] = useState<TabId>('downloaded');
  const [expandedCourses, setExpandedCourses] = useState<Set<string>>(new Set());
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const {
    downloads, queue, quality, storage, totalDownloadedSize, initialized,
    initialize, refreshStorage, setQuality, startDownload, removeDownload, clearAll,
    isDownloaded, getProgress,
  } = useDownloadStore();

  // Initialize store on mount
  useEffect(() => { initialize(); }, [initialize]);

  // Refresh storage periodically
  useEffect(() => {
    refreshStorage();
    const interval = setInterval(refreshStorage, 30_000);
    return () => clearInterval(interval);
  }, [refreshStorage]);

  // Fetch available courses (online only)
  const { data: courses } = useQuery<AvailableCourse[]>({
    queryKey: ['downloads', 'courses'],
    queryFn: async () => {
      const { data: res } = await api.get('/content/courses');
      return res.data;
    },
    staleTime: 5 * 60 * 1000,
    enabled: isOnline,
  });

  const toggleCourse = useCallback((courseId: string) => {
    setExpandedCourses((prev) => {
      const next = new Set(prev);
      if (next.has(courseId)) next.delete(courseId); else next.add(courseId);
      return next;
    });
  }, []);

  const handleDownload = useCallback((lesson: AvailableLesson, chapter: AvailableChapter, course: AvailableCourse) => {
    const info: LessonDownloadInfo = {
      id: lesson.id,
      title: lesson.title,
      mediaType: lesson.mediaType,
      fileSizeBytes: Number(lesson.fileSizeBytes || 0),
      chapterTitle: chapter.title,
      courseSubject: course.subject,
      courseTitle: course.title,
    };
    startDownload(info);
  }, [startDownload]);

  const handleClearAll = useCallback(async () => {
    await clearAll();
    setShowClearConfirm(false);
  }, [clearAll]);

  if (!initialized) {
    return (
      <>
        <TopBar />
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 size={24} className="text-jade-500 animate-spin" />
        </div>
      </>
    );
  }

  const downloadedCount = downloads.length;
  const activeDownloads = Array.from(queue.values()).filter((d) => d.status === 'downloading' || d.status === 'preparing').length;

  return (
    <>
      <TopBar />

      {/* ── Header ───────────────────────────────────────── */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink-900 tracking-tight">{t.downloads_title}</h1>
          <p className="text-xs text-ink-400 mt-1">
            {downloadedCount > 0
              ? `${downloadedCount} ${t.courses_lessons} · ${formatBytes(totalDownloadedSize)}`
              : 'Download lessons for offline access'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {activeDownloads > 0 && (
            <Badge variant="jade" className="text-[10px] flex items-center gap-1 animate-pulse">
              <Download size={10} /> {activeDownloads} active
            </Badge>
          )}
          <Badge variant={isOnline ? 'jade' : 'amber'} className="text-[10px] flex items-center gap-1">
            {isOnline ? <Wifi size={10} /> : <WifiOff size={10} />}
            {isOnline ? 'Online' : 'Offline'}
          </Badge>
        </div>
      </div>

      {/* ── Storage Bar ──────────────────────────────────── */}
      {storage && (
        <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-4 mb-5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <HardDrive size={14} className="text-ink-500" />
              <span className="text-[12px] font-medium text-ink-700">{t.downloads_storage}</span>
            </div>
            <span className="text-[11px] text-ink-400">
              {formatBytes(totalDownloadedSize)} downloaded · {storage.usedFormatted} / {storage.totalFormatted}
            </span>
          </div>
          <div className="h-2.5 bg-ink-100 rounded-full overflow-hidden">
            <div
              className={cn('h-full rounded-full transition-all', storage.percentage > 80 ? 'bg-red-500' : storage.percentage > 50 ? 'bg-amber-500' : 'bg-jade-500')}
              style={{ width: `${Math.max(storage.percentage, 1)}%` }}
            />
          </div>
          <span className="text-[10px] text-ink-400 mt-1 block">{storage.percentage}% of available storage</span>
        </div>
      )}

      {/* ── Tabs ─────────────────────────────────────────── */}
      <div className="flex gap-2 mb-5">
        {([
          { id: 'downloaded' as TabId, label: t.downloads_cached, count: downloadedCount },
          { id: 'available' as TabId, label: t.downloads_available, count: courses?.reduce((a, c) => a + c.chapters.reduce((b, ch) => b + ch.lessons.length, 0), 0) || 0 },
          { id: 'settings' as TabId, label: 'Settings', count: null },
        ]).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'px-4 py-2 rounded-[var(--radius-md)] text-[12px] font-medium cursor-pointer transition-colors border',
              activeTab === tab.id
                ? 'bg-ink-900 text-white border-ink-900'
                : 'bg-ink-0 text-ink-600 border-ink-200 hover:bg-ink-50'
            )}
          >
            {tab.id === 'settings' && <Settings2 size={12} className="inline mr-1 -mt-0.5" />}
            {tab.label} {tab.count !== null && `(${tab.count})`}
          </button>
        ))}
      </div>

      {/* ═══ Downloaded Tab ═══════════════════════════════ */}
      {activeTab === 'downloaded' && (
        <div>
          {downloads.length === 0 ? (
            <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-12 text-center">
              <CloudOff size={40} className="text-ink-200 mx-auto mb-3" />
              <p className="text-sm text-ink-500 font-medium">No downloaded content</p>
              <p className="text-xs text-ink-400 mt-1">Switch to the "Available" tab to download lessons for offline use</p>
              <button
                onClick={() => setActiveTab('available')}
                className="mt-4 px-4 py-2 bg-jade-600 text-white text-xs rounded-[var(--radius-md)] hover:bg-jade-700 cursor-pointer transition-colors"
              >
                <Download size={12} className="inline mr-1.5 -mt-0.5" />
                Browse Available Content
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Summary bar */}
              <div className="flex items-center justify-between mb-2">
                <span className="label-mono text-ink-400 text-[9px]">
                  {downloads.length} {t.courses_lessons} · {formatBytes(totalDownloadedSize)}
                </span>
                <button
                  onClick={() => setShowClearConfirm(true)}
                  className="text-[10px] text-red-500 hover:text-red-600 cursor-pointer flex items-center gap-1"
                >
                  <Trash2 size={10} /> {t.downloads_clear_all}
                </button>
              </div>

              {/* Downloaded list */}
              {downloads.map((dl) => {
                const MIcon = mediaIcons[dl.mediaType] || Play;
                const colors = mediaColors[dl.mediaType] || mediaColors.VIDEO;
                return (
                  <div
                    key={dl.lessonId}
                    className="bg-ink-0 rounded-[var(--radius-md)] border border-ink-100 p-3.5 flex items-center gap-3 hover:shadow-sm transition-shadow group"
                  >
                    <div
                      className={cn('w-10 h-10 rounded-[var(--radius-sm)] flex items-center justify-center flex-shrink-0 cursor-pointer', colors.bg)}
                      onClick={() => navigate(`/lesson/${dl.lessonId}`)}
                    >
                      <MIcon size={16} className={colors.text} />
                    </div>
                    <div className="flex-1 min-w-0 cursor-pointer" onClick={() => navigate(`/lesson/${dl.lessonId}`)}>
                      <div className="text-[12px] font-medium text-ink-800 truncate">{dl.title}</div>
                      <div className="text-[10px] text-ink-400 mt-0.5">
                        {dl.courseSubject} · {dl.chapterTitle}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge variant="jade" className="text-[9px]">{qualityLabels[dl.quality].label.split(' ')[0]}</Badge>
                      <span className="text-[10px] text-ink-400">{formatBytes(dl.fileSizeBytes)}</span>
                      <CheckCircle2 size={14} className="text-jade-500" />
                      <button
                        onClick={() => removeDownload(dl.lessonId)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-red-400 hover:text-red-600 cursor-pointer transition-all"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Clear confirmation modal */}
          {showClearConfirm && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-ink-0 rounded-[var(--radius-xl)] p-6 max-w-sm w-full shadow-xl">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
                    <AlertCircle size={20} className="text-red-500" />
                  </div>
                  <div>
                    <h3 className="text-[14px] font-semibold text-ink-900">Clear All Downloads?</h3>
                    <p className="text-[11px] text-ink-400">This will remove {downloads.length} downloaded lessons ({formatBytes(totalDownloadedSize)})</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowClearConfirm(false)}
                    className="flex-1 py-2.5 px-4 text-[12px] font-medium text-ink-600 border border-ink-200 rounded-[var(--radius-md)] cursor-pointer hover:bg-ink-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleClearAll}
                    className="flex-1 py-2.5 px-4 text-[12px] font-medium text-white bg-red-600 rounded-[var(--radius-md)] cursor-pointer hover:bg-red-700"
                  >
                    <Trash2 size={12} className="inline mr-1 -mt-0.5" />
                    Clear All
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══ Available Tab ════════════════════════════════ */}
      {activeTab === 'available' && (
        <div>
          {!isOnline ? (
            <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-12 text-center">
              <WifiOff size={40} className="text-ink-200 mx-auto mb-3" />
              <p className="text-sm text-ink-500 font-medium">You're offline</p>
              <p className="text-xs text-ink-400 mt-1">Connect to the internet to browse available content for download</p>
            </div>
          ) : !courses || courses.length === 0 ? (
            <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-12 text-center">
              <FolderOpen size={40} className="text-ink-200 mx-auto mb-3" />
              <p className="text-sm text-ink-500">No content available</p>
            </div>
          ) : (
            <div className="space-y-3">
              {courses.map((course) => {
                const isExpanded = expandedCourses.has(course.id);
                const totalLessons = course.chapters.reduce((a, ch) => a + ch.lessons.length, 0);
                const downloadedInCourse = course.chapters.reduce(
                  (a, ch) => a + ch.lessons.filter((l) => isDownloaded(l.id)).length, 0);

                return (
                  <div key={course.id} className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 overflow-hidden">
                    {/* Course header */}
                    <button
                      onClick={() => toggleCourse(course.id)}
                      className="w-full flex items-center gap-3 p-4 cursor-pointer hover:bg-ink-50 transition-colors text-left"
                    >
                      {isExpanded ? <ChevronDown size={14} className="text-ink-400" /> : <ChevronRight size={14} className="text-ink-400" />}
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-medium text-ink-800">{course.title}</div>
                        <div className="text-[10px] text-ink-400 mt-0.5">{course.subject} · {course.grade} · {totalLessons} lessons</div>
                      </div>
                      {downloadedInCourse > 0 && (
                        <Badge variant="jade" className="text-[9px]">{downloadedInCourse}/{totalLessons}</Badge>
                      )}
                    </button>

                    {/* Chapters + Lessons */}
                    {isExpanded && (
                      <div className="border-t border-ink-100 divide-y divide-ink-50">
                        {course.chapters.map((chapter) => (
                          <div key={chapter.id} className="px-4 py-3">
                            <div className="text-[11px] font-semibold text-ink-600 mb-2 uppercase tracking-wider">
                              {chapter.title}
                            </div>
                            <div className="space-y-1.5">
                              {chapter.lessons.map((lesson) => {
                                const downloaded = isDownloaded(lesson.id);
                                const progress = getProgress(lesson.id);
                                const MIcon = mediaIcons[lesson.mediaType] || Play;
                                const colors = mediaColors[lesson.mediaType] || mediaColors.VIDEO;

                                return (
                                  <div key={lesson.id} className="flex items-center gap-2.5 py-1.5">
                                    <div className={cn('w-7 h-7 rounded-[var(--radius-sm)] flex items-center justify-center flex-shrink-0', colors.bg)}>
                                      <MIcon size={12} className={colors.text} />
                                    </div>
                                    <span className="flex-1 text-[11px] text-ink-600 truncate">{lesson.title}</span>
                                    <span className="text-[10px] text-ink-300 flex-shrink-0">{formatBytes(Number(lesson.fileSizeBytes || 0))}</span>

                                    {/* Download state */}
                                    {downloaded ? (
                                      <div className="flex items-center gap-1.5 flex-shrink-0">
                                        <CheckCircle2 size={14} className="text-jade-500" />
                                        <button
                                          onClick={() => removeDownload(lesson.id)}
                                          className="text-[9px] text-red-400 hover:text-red-600 cursor-pointer"
                                        >
                                          Remove
                                        </button>
                                      </div>
                                    ) : progress ? (
                                      <div className="flex items-center gap-1.5 flex-shrink-0">
                                        {progress.status === 'error' ? (
                                          <AlertCircle size={14} className="text-red-400" />
                                        ) : (
                                          <ProgressRing progress={progress.progress} />
                                        )}
                                        <span className="text-[9px] text-ink-400">
                                          {progress.status === 'preparing' ? 'Preparing...' :
                                           progress.status === 'error' ? 'Failed' :
                                           `${progress.progress}%`}
                                        </span>
                                      </div>
                                    ) : (
                                      <button
                                        onClick={() => handleDownload(lesson, chapter, course)}
                                        className="flex items-center gap-1 text-[10px] text-jade-600 hover:text-jade-700 cursor-pointer font-medium flex-shrink-0"
                                      >
                                        <Download size={12} /> Download
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ═══ Settings Tab ═════════════════════════════════ */}
      {activeTab === 'settings' && (
        <div className="space-y-4">
          {/* Download Quality */}
          <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-5">
            <h3 className="text-[13px] font-semibold text-ink-800 mb-1">Download Quality</h3>
            <p className="text-[10px] text-ink-400 mb-4">Choose quality for new downloads. Higher quality uses more storage.</p>
            <div className="grid grid-cols-3 gap-2">
              {(['low', 'medium', 'high'] as DownloadQuality[]).map((q) => {
                const isActive = quality === q;
                return (
                  <button
                    key={q}
                    onClick={() => setQuality(q)}
                    className={cn(
                      'p-3 rounded-[var(--radius-md)] border text-center cursor-pointer transition-all',
                      isActive
                        ? 'bg-jade-50 border-jade-300 ring-1 ring-jade-200'
                        : 'bg-ink-0 border-ink-200 hover:border-jade-200'
                    )}
                  >
                    <div className={cn('text-[12px] font-medium', isActive ? 'text-jade-700' : 'text-ink-700')}>
                      {qualityLabels[q].label}
                    </div>
                    <div className="text-[9px] text-ink-400 mt-0.5">{qualityLabels[q].desc}</div>
                    {isActive && <CheckCircle2 size={12} className="text-jade-500 mx-auto mt-1.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Storage Overview */}
          <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-5">
            <h3 className="text-[13px] font-semibold text-ink-800 mb-3">Storage Overview</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-ink-500">Downloaded Content</span>
                <span className="text-ink-800 font-medium">{formatBytes(totalDownloadedSize)}</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-ink-500">Browser Storage Used</span>
                <span className="text-ink-800 font-medium">{storage?.usedFormatted || '—'}</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-ink-500">Total Available</span>
                <span className="text-ink-800 font-medium">{storage?.totalFormatted || '—'}</span>
              </div>
              {storage && (
                <div className="pt-2">
                  <div className="h-3 bg-ink-100 rounded-full overflow-hidden">
                    <div
                      className={cn('h-full rounded-full transition-all', storage.percentage > 80 ? 'bg-red-500' : storage.percentage > 50 ? 'bg-amber-500' : 'bg-jade-500')}
                      style={{ width: `${Math.max(storage.percentage, 1)}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-ink-400 mt-1">{storage.percentage}% used</div>
                </div>
              )}
            </div>
          </div>

          {/* Clear All */}
          <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-red-100 p-5">
            <h3 className="text-[13px] font-semibold text-red-700 mb-1">{t.downloads_clear_all}</h3>
            <p className="text-[10px] text-ink-400 mb-4">
              Remove all {downloads.length} downloaded lessons ({formatBytes(totalDownloadedSize)}). This cannot be undone.
            </p>
            <button
              onClick={() => downloads.length > 0 ? setShowClearConfirm(true) : undefined}
              disabled={downloads.length === 0}
              className={cn(
                'w-full flex items-center justify-center gap-2 py-3 px-4 rounded-[var(--radius-md)] text-[12px] font-medium transition-colors',
                downloads.length > 0
                  ? 'border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer'
                  : 'border border-ink-100 text-ink-300 cursor-not-allowed'
              )}
            >
              <Trash2 size={14} /> {t.downloads_clear_all}
            </button>
          </div>
        </div>
      )}

      {/* ── Clear Confirmation Modal (shared) ──────────── */}
      {showClearConfirm && activeTab !== 'downloaded' && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-ink-0 rounded-[var(--radius-xl)] p-6 max-w-sm w-full shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
                <AlertCircle size={20} className="text-red-500" />
              </div>
              <div>
                <h3 className="text-[14px] font-semibold text-ink-900">Clear All Downloads?</h3>
                <p className="text-[11px] text-ink-400">
                  This will remove {downloads.length} lessons ({formatBytes(totalDownloadedSize)})
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 py-2.5 px-4 text-[12px] font-medium text-ink-600 border border-ink-200 rounded-[var(--radius-md)] cursor-pointer hover:bg-ink-50"
              >
                Cancel
              </button>
              <button
                onClick={handleClearAll}
                className="flex-1 py-2.5 px-4 text-[12px] font-medium text-white bg-red-600 rounded-[var(--radius-md)] cursor-pointer hover:bg-red-700"
              >
                <Trash2 size={12} className="inline mr-1 -mt-0.5" /> Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
