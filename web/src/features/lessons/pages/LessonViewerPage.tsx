import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import {
  ArrowLeft, Play, Pause, Volume2, VolumeX, Maximize, FileText, Mic,
  CheckCircle2, Clock, ChevronRight, Loader2, SkipBack, SkipForward,
  Download, WifiOff,
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useParams, useNavigate } from 'react-router-dom';
import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { getOfflineLessonMedia, isLessonOffline } from '@/lib/offlineStorage';
import { useDownloadStore, type LessonDownloadInfo } from '@/store/downloadStore';
import { useAppStore } from '@/store/appStore';

// ── Types ──────────────────────────────────────────────────────

interface LessonData {
  id: string;
  title: string;
  description: string | null;
  mediaType: 'VIDEO' | 'PDF' | 'AUDIO';
  mediaUrl: string;
  mediaUrl360p: string | null;
  thumbnailUrl: string | null;
  durationSeconds: number;
  fileSizeBytes: string;
  keyPoints: string[] | null;
  sequenceOrder: number;
  chapter: {
    id: string;
    title: string;
    course: { id: string; title: string; subject: string; grade: string };
    lessons?: { id: string; title: string; mediaType: string; durationSeconds: number; sequenceOrder: number }[];
  };
  quizzes: { id: string; title: string; timeLimitSeconds: number }[];
}

interface ProgressRecord {
  lessonId: string;
  percentage: number;
  positionSeconds: number;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2];

// ── YouTube Helpers ─────────────────────────────────────────────

function getYouTubeVideoId(url: string): string | null {
  try {
    const u = new URL(url);
    // youtube.com/watch?v=ID
    if ((u.hostname === 'www.youtube.com' || u.hostname === 'youtube.com') && u.searchParams.get('v')) {
      return u.searchParams.get('v');
    }
    // youtu.be/ID
    if (u.hostname === 'youtu.be') {
      return u.pathname.slice(1).split('/')[0] || null;
    }
    // youtube.com/embed/ID
    if ((u.hostname === 'www.youtube.com' || u.hostname === 'youtube.com') && u.pathname.startsWith('/embed/')) {
      return u.pathname.split('/embed/')[1]?.split('?')[0] || null;
    }
  } catch {
    // Not a valid URL
  }
  return null;
}

// ── YouTube Embed Player ────────────────────────────────────────

function YouTubePlayer({ videoId, onProgress }: {
  videoId: string;
  onProgress: (pct: number, pos: number) => void;
}) {
  // Mark as started when component mounts
  useEffect(() => {
    // Give the user a bit of time, then mark 50% watched
    const timer = setTimeout(() => onProgress(50, 0), 30000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="bg-ink-900 rounded-[var(--radius-lg)] overflow-hidden">
      <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
        <iframe
          src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&autoplay=0`}
          className="absolute inset-0 w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          title="YouTube video"
        />
      </div>
    </div>
  );
}

// ── Video Player (direct file) ──────────────────────────────────

function DirectVideoPlayer({ src, initialPosition, onProgress }: {
  src: string;
  initialPosition: number;
  onProgress: (pct: number, pos: number) => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [muted, setMuted] = useState(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onLoaded = () => {
      setDuration(video.duration);
      if (initialPosition > 0 && initialPosition < video.duration) {
        video.currentTime = initialPosition;
      }
    };
    const onTimeUpdate = () => setCurrentTime(video.currentTime);
    const onEnded = () => { setPlaying(false); onProgress(100, video.duration); };

    video.addEventListener('loadedmetadata', onLoaded);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('ended', onEnded);

    return () => {
      video.removeEventListener('loadedmetadata', onLoaded);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('ended', onEnded);
    };
  }, [initialPosition]);

  // Save progress every 10s
  useEffect(() => {
    if (playing) {
      progressTimerRef.current = setInterval(() => {
        const video = videoRef.current;
        if (video && video.duration > 0) {
          const pct = Math.round((video.currentTime / video.duration) * 100);
          onProgress(pct, Math.floor(video.currentTime));
        }
      }, 10000);
    }
    return () => { if (progressTimerRef.current) clearInterval(progressTimerRef.current); };
  }, [playing, onProgress]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (playing) { video.pause(); } else { video.play(); }
    setPlaying(!playing);
  };

  const seekTo = (e: React.MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    if (!video || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    video.currentTime = pct * duration;
  };

  const changeSpeed = (s: number) => {
    if (videoRef.current) videoRef.current.playbackRate = s;
    setSpeed(s);
    setShowSpeedMenu(false);
  };

  const skip = (delta: number) => {
    if (videoRef.current) videoRef.current.currentTime += delta;
  };

  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-ink-900 rounded-[var(--radius-lg)] overflow-hidden relative group">
      <video ref={videoRef} src={src} muted={muted} className="w-full aspect-video bg-black" preload="metadata" />

      {/* Custom Controls */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity">
        {/* Seek Bar */}
        <div className="h-1.5 bg-white/20 rounded-full mb-3 cursor-pointer" onClick={seekTo}>
          <div
            className="h-full bg-jade-500 rounded-full relative"
            style={{ width: duration ? `${(currentTime / duration) * 100}%` : '0%' }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-md" />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={togglePlay} className="text-white hover:text-jade-400 cursor-pointer">
            {playing ? <Pause size={20} /> : <Play size={20} fill="white" />}
          </button>
          <button onClick={() => skip(-10)} className="text-white/60 hover:text-white cursor-pointer"><SkipBack size={16} /></button>
          <button onClick={() => skip(10)} className="text-white/60 hover:text-white cursor-pointer"><SkipForward size={16} /></button>

          <span className="text-[11px] text-white/70 font-mono-ui">{fmt(currentTime)} / {fmt(duration)}</span>

          <div className="ml-auto flex items-center gap-3">
            <button onClick={() => setMuted(!muted)} className="text-white/60 hover:text-white cursor-pointer">
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>

            {/* Speed selector */}
            <div className="relative">
              <button onClick={() => setShowSpeedMenu(!showSpeedMenu)} className="text-[11px] text-white/70 hover:text-white bg-white/10 px-2 py-0.5 rounded cursor-pointer">
                {speed}x
              </button>
              {showSpeedMenu && (
                <div className="absolute bottom-8 right-0 bg-ink-800 border border-white/10 rounded-[var(--radius-md)] py-1 shadow-lg z-10">
                  {SPEED_OPTIONS.map((s) => (
                    <button key={s} onClick={() => changeSpeed(s)} className={cn('block w-full px-4 py-1.5 text-[11px] text-left cursor-pointer hover:bg-white/10', s === speed ? 'text-jade-400' : 'text-white/70')}>
                      {s}x
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button onClick={() => videoRef.current?.requestFullscreen()} className="text-white/60 hover:text-white cursor-pointer">
              <Maximize size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Smart Video Player (auto-detects YouTube vs direct) ─────────

function VideoPlayer({ src, initialPosition, onProgress }: {
  src: string;
  initialPosition: number;
  onProgress: (pct: number, pos: number) => void;
}) {
  const ytId = getYouTubeVideoId(src);

  if (ytId) {
    return <YouTubePlayer videoId={ytId} onProgress={onProgress} />;
  }

  return <DirectVideoPlayer src={src} initialPosition={initialPosition} onProgress={onProgress} />;
}

// ── PDF Viewer (iframe-based — works with any CDN) ──────────────

function PdfViewer({ src, onProgress }: { src: string; onProgress: (pct: number) => void }) {
  const [loadFailed, setLoadFailed] = useState(false);
  const [useGoogleViewer, setUseGoogleViewer] = useState(false);

  // Mark progress when the user views the PDF
  useEffect(() => {
    const timer = setTimeout(() => onProgress(50), 5000);
    const fullTimer = setTimeout(() => onProgress(100), 60000);
    return () => { clearTimeout(timer); clearTimeout(fullTimer); };
  }, []);

  // Check if it's a Google Drive link and convert
  const getViewerUrl = () => {
    try {
      const u = new URL(src);
      // Google Drive file — convert to preview
      if (u.hostname === 'drive.google.com' && u.pathname.includes('/file/d/')) {
        const fileId = u.pathname.split('/file/d/')[1]?.split('/')[0];
        if (fileId) return `https://drive.google.com/file/d/${fileId}/preview`;
      }
    } catch { /* not a URL, use as-is */ }

    if (useGoogleViewer) {
      return `https://docs.google.com/gview?url=${encodeURIComponent(src)}&embedded=true`;
    }

    return src;
  };

  const viewerUrl = getViewerUrl();

  return (
    <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-ink-100 bg-ink-50">
        <div className="flex items-center gap-2">
          <FileText size={13} className="text-red-500" />
          <span className="text-[11px] font-medium text-ink-600">PDF Document</span>
        </div>
        <div className="flex items-center gap-2">
          {!useGoogleViewer && (
            <button
              onClick={() => setUseGoogleViewer(true)}
              className="text-[10px] px-2.5 py-1 text-ink-500 border border-ink-200 rounded-[var(--radius-sm)] cursor-pointer hover:bg-ink-100"
            >
              Can't see PDF? Try alternate viewer
            </button>
          )}
          {useGoogleViewer && (
            <button
              onClick={() => setUseGoogleViewer(false)}
              className="text-[10px] px-2.5 py-1 text-ink-500 border border-ink-200 rounded-[var(--radius-sm)] cursor-pointer hover:bg-ink-100"
            >
              Use default viewer
            </button>
          )}
          <a
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] px-2.5 py-1 text-jade-600 border border-jade-200 rounded-[var(--radius-sm)] hover:bg-jade-50"
          >
            Open in new tab ↗
          </a>
        </div>
      </div>

      {/* PDF Frame */}
      {!loadFailed ? (
        <iframe
          src={viewerUrl}
          className="w-full border-0"
          style={{ height: '75vh', minHeight: '500px' }}
          title="PDF Document"
          onError={() => setLoadFailed(true)}
        />
      ) : (
        <div className="flex flex-col items-center justify-center p-12 gap-4 min-h-[400px]">
          <FileText size={40} className="text-ink-200" />
          <p className="text-sm text-ink-500">Unable to display PDF inline.</p>
          <div className="flex gap-3">
            <button
              onClick={() => { setUseGoogleViewer(true); setLoadFailed(false); }}
              className="px-4 py-2 text-xs text-ink-700 border border-ink-200 rounded-[var(--radius-md)] cursor-pointer hover:bg-ink-50"
            >
              Try Google Viewer
            </button>
            <a
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 text-xs text-white bg-jade-600 rounded-[var(--radius-md)] hover:bg-jade-700"
            >
              Open PDF Directly
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Audio Player ────────────────────────────────────────────────

function AudioPlayer({ src, initialPosition, onProgress }: {
  src: string;
  initialPosition: number;
  onProgress: (pct: number, pos: number) => void;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoaded = () => {
      setDuration(audio.duration);
      if (initialPosition > 0) audio.currentTime = initialPosition;
    };
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onEnded = () => { setPlaying(false); onProgress(100, audio.duration); };

    audio.addEventListener('loadedmetadata', onLoaded);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);

    // Media Session API for lock screen controls
    if ('mediaSession' in navigator) {
      navigator.mediaSession.setActionHandler('play', () => { audio.play(); setPlaying(true); });
      navigator.mediaSession.setActionHandler('pause', () => { audio.pause(); setPlaying(false); });
    }

    return () => {
      audio.removeEventListener('loadedmetadata', onLoaded);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
    };
  }, [initialPosition]);

  // Save progress every 10s
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (playing) {
      timer = setInterval(() => {
        const audio = audioRef.current;
        if (audio && audio.duration > 0) {
          onProgress(Math.round((audio.currentTime / audio.duration) * 100), Math.floor(audio.currentTime));
        }
      }, 10000);
    }
    return () => clearInterval(timer);
  }, [playing, onProgress]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) audio.pause(); else audio.play();
    setPlaying(!playing);
  };

  const seekTo = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    audio.currentTime = ((e.clientX - rect.left) / rect.width) * duration;
  };

  const fmt = (s: number) => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;

  return (
    <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-6">
      <audio ref={audioRef} src={src} preload="metadata" />
      <div className="flex items-center gap-4">
        <button onClick={togglePlay} className="w-14 h-14 rounded-full bg-ink-900 flex items-center justify-center hover:bg-jade-700 transition-colors cursor-pointer flex-shrink-0">
          {playing ? <Pause size={20} className="text-white" /> : <Play size={20} fill="white" className="text-white ml-0.5" />}
        </button>
        <div className="flex-1">
          <div className="h-2 bg-ink-100 rounded-full cursor-pointer mb-1.5" onClick={seekTo}>
            <div className="h-full bg-jade-500 rounded-full transition-all" style={{ width: duration ? `${(currentTime / duration) * 100}%` : '0%' }} />
          </div>
          <div className="flex justify-between text-[10px] text-ink-400 font-mono-ui">
            <span>{fmt(currentTime)}</span>
            <span>{fmt(duration)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Lesson Viewer ──────────────────────────────────────────

export function LessonViewerPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: lesson, isLoading } = useQuery<LessonData>({
    queryKey: ['lesson', lessonId],
    queryFn: async () => {
      const { data: res } = await api.get(`/content/lessons/${lessonId}`);
      return res.data;
    },
    enabled: !!lessonId,
  });

  // ── Offline support ────────────────────────────────────
  const isOnline = useAppStore((s) => s.isOnline);
  const { isDownloaded, startDownload, getProgress } = useDownloadStore();
  const [offlineBlobUrl, setOfflineBlobUrl] = useState<string | null>(null);
  const [offlineChecked, setOfflineChecked] = useState(false);

  useEffect(() => {
    if (!lessonId) return;
    let revoked = false;
    (async () => {
      const hasOffline = await isLessonOffline(lessonId);
      if (hasOffline) {
        const blob = await getOfflineLessonMedia(lessonId);
        if (blob && !revoked) {
          setOfflineBlobUrl(URL.createObjectURL(blob));
        }
      }
      setOfflineChecked(true);
    })();
    return () => {
      revoked = true;
      if (offlineBlobUrl) URL.revokeObjectURL(offlineBlobUrl);
    };
  }, [lessonId]);

  const dlProgress = lessonId ? getProgress(lessonId) : undefined;
  const lessonIsDownloaded = lessonId ? isDownloaded(lessonId) : false;

  // Determine the media source: offline blob > online URL
  const getMediaSrc = useCallback(() => {
    if (offlineBlobUrl) return offlineBlobUrl;
    return lesson?.mediaUrl || '';
  }, [offlineBlobUrl, lesson?.mediaUrl]);

  const handleDownloadLesson = useCallback(() => {
    if (!lesson) return;
    const info: LessonDownloadInfo = {
      id: lesson.id,
      title: lesson.title,
      mediaType: lesson.mediaType,
      fileSizeBytes: Number(lesson.fileSizeBytes || 0),
      chapterTitle: lesson.chapter.title,
      courseSubject: lesson.chapter.course.subject,
      courseTitle: lesson.chapter.course.title,
    };
    startDownload(info);
  }, [lesson, startDownload]);

  const { data: allProgress } = useQuery<ProgressRecord[]>({
    queryKey: ['progress'],
    queryFn: async () => {
      const { data: res } = await api.get('/progress');
      return res.data;
    },
    staleTime: 2 * 60 * 1000,
  });

  const progressMap = useMemo(() => {
    const map = new Map<string, ProgressRecord>();
    allProgress?.forEach((p) => map.set(p.lessonId, p));
    return map;
  }, [allProgress]);

  const currentProgress = lessonId ? progressMap.get(lessonId) : undefined;

  // Sibling lessons in the same chapter
  const { data: chapterLessons } = useQuery({
    queryKey: ['chapterLessons', lesson?.chapter?.id],
    queryFn: async () => {
      if (!lesson?.chapter?.course?.id) return [];
      const { data: res } = await api.get(`/content/courses/${lesson.chapter.course.id}`);
      const course = res.data;
      const ch = course.chapters.find((c: { id: string }) => c.id === lesson.chapter.id);
      return ch?.lessons || [];
    },
    enabled: !!lesson?.chapter?.id,
  });

  // Progress mutation
  const progressMutation = useMutation({
    mutationFn: async ({ percentage, positionSeconds }: { percentage: number; positionSeconds: number }) => {
      await api.put(`/progress/${lessonId}`, {
        percentage,
        positionSeconds,
        localUpdatedAt: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['progress'] });
    },
  });

  const saveProgress = useCallback((pct: number, pos: number) => {
    progressMutation.mutate({ percentage: pct, positionSeconds: pos });
  }, [progressMutation]);

  if (isLoading || !lesson) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 size={24} className="text-jade-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex gap-6">
      {/* Left — Content Area */}
      <div className="flex-1 min-w-0">
        {/* Top bar */}
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => navigate(`/courses/${lesson.chapter.course.id}`)} className="w-8 h-8 rounded-full bg-ink-0 border border-ink-200 flex items-center justify-center hover:bg-ink-50 cursor-pointer">
            <ArrowLeft size={14} className="text-ink-600" />
          </button>
          <div className="flex-1 min-w-0">
            <Badge variant="neutral" className="text-[9px] mb-1">{lesson.chapter.course.subject} · {lesson.chapter.title}</Badge>
            <h2 className="font-display text-lg font-semibold text-ink-900 tracking-tight truncate">{lesson.title}</h2>
          </div>
          {/* Download button */}
          {!lessonIsDownloaded && !dlProgress && isOnline && (
            <button
              onClick={handleDownloadLesson}
              className="w-8 h-8 rounded-full bg-ink-0 border border-ink-200 flex items-center justify-center hover:bg-jade-50 hover:border-jade-300 cursor-pointer transition-colors"
              title="Download for offline"
            >
              <Download size={14} className="text-ink-600" />
            </button>
          )}
          {dlProgress && (
            <Badge variant="jade" className="text-[9px] animate-pulse">
              {dlProgress.status === 'preparing' ? 'Preparing...' : `${dlProgress.progress}%`}
            </Badge>
          )}
          {lessonIsDownloaded && (
            <Badge variant="jade" className="text-[9px] flex items-center gap-1">
              <CheckCircle2 size={10} /> Offline
            </Badge>
          )}
        </div>

        {/* Progress strip */}
        <div className="mb-4">
          <ProgressBar value={currentProgress?.percentage || 0} />
        </div>

        {/* Media Player */}
        {/* Media Player — with offline support */}
        {!isOnline && !offlineBlobUrl && offlineChecked ? (
          <div className="bg-ink-50 rounded-[var(--radius-lg)] border border-ink-200 p-12 text-center">
            <WifiOff size={40} className="text-ink-200 mx-auto mb-3" />
            <p className="text-sm text-ink-500 font-medium">This lesson is not available offline</p>
            <p className="text-xs text-ink-400 mt-1">Download it first or connect to the internet to play</p>
          </div>
        ) : (
          <>
            {lesson.mediaType === 'VIDEO' && (
              <VideoPlayer
                src={getMediaSrc()}
                initialPosition={currentProgress?.positionSeconds || 0}
                onProgress={saveProgress}
              />
            )}

            {lesson.mediaType === 'PDF' && (
              <PdfViewer
                src={getMediaSrc()}
                onProgress={(pct) => saveProgress(pct, 0)}
              />
            )}

            {lesson.mediaType === 'AUDIO' && (
              <AudioPlayer
                src={getMediaSrc()}
                initialPosition={currentProgress?.positionSeconds || 0}
                onProgress={saveProgress}
              />
            )}
          </>
        )}

        {/* Lesson Info */}
        <div className="mt-5">
          <h3 className="font-display text-lg font-semibold text-ink-900 mb-1">{lesson.title}</h3>
          {lesson.description && (
            <p className="text-xs text-ink-600 leading-relaxed mb-4">{lesson.description}</p>
          )}
        </div>

        {/* Key Points */}
        {lesson.keyPoints && lesson.keyPoints.length > 0 && (
          <div className="bg-jade-50 border-l-3 border-jade-500 rounded-[var(--radius-md)] p-4 mt-4">
            <h4 className="text-[12px] font-semibold text-jade-800 mb-2">Key Takeaways</h4>
            <ul className="space-y-1.5">
              {lesson.keyPoints.map((point, i) => (
                <li key={i} className="text-[12px] text-jade-700 flex items-start gap-2">
                  <span className="text-jade-500 mt-0.5">•</span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Quiz Link */}
        {lesson.quizzes.length > 0 && (
          <div className="mt-5 bg-ink-0 border border-ink-100 rounded-[var(--radius-lg)] p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center">
              <CheckCircle2 size={18} className="text-amber-600" />
            </div>
            <div className="flex-1">
              <div className="text-[13px] font-medium text-ink-800">{lesson.quizzes[0].title}</div>
              <div className="text-[10px] text-ink-400">{Math.floor(lesson.quizzes[0].timeLimitSeconds / 60)} min time limit</div>
            </div>
            <button
              onClick={() => navigate(`/quiz/${lesson.quizzes[0].id}`)}
              className="px-4 py-2 bg-ink-900 text-white text-[12px] rounded-[var(--radius-md)] hover:bg-jade-700 cursor-pointer"
            >
              Take Quiz
            </button>
          </div>
        )}
      </div>

      {/* Right — Chapter Sidebar (desktop) */}
      <div className="hidden lg:block w-[280px] flex-shrink-0">
        <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 sticky top-6">
          <div className="px-4 py-3 border-b border-ink-100">
            <div className="text-[12px] font-semibold text-ink-800">{lesson.chapter.title}</div>
            <div className="text-[10px] text-ink-400 mt-0.5">{chapterLessons?.length || 0} lessons</div>
          </div>
          <div className="max-h-[calc(100vh-200px)] overflow-y-auto">
            {(chapterLessons || []).map((cl: { id: string; title: string; mediaType: string; durationSeconds: number }, idx: number) => {
              const isActive = cl.id === lessonId;
              const lProg = progressMap.get(cl.id);
              const isComplete = (lProg?.percentage || 0) >= 100;
              const MIcon = cl.mediaType === 'VIDEO' ? Play : cl.mediaType === 'PDF' ? FileText : Mic;

              return (
                <div
                  key={cl.id}
                  onClick={() => navigate(`/lesson/${cl.id}`)}
                  className={cn(
                    'flex items-center gap-2.5 px-4 py-2.5 cursor-pointer transition-colors border-b border-ink-50 last:border-b-0',
                    isActive ? 'bg-jade-50' : 'hover:bg-ink-50'
                  )}
                >
                  <div className={cn('w-6 h-6 rounded-full flex items-center justify-center text-[10px] flex-shrink-0', isComplete ? 'bg-jade-100 text-jade-600' : isActive ? 'bg-jade-500 text-white' : 'bg-ink-100 text-ink-500')}>
                    {isComplete ? <CheckCircle2 size={12} /> : idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={cn('text-[11px] truncate', isActive ? 'text-jade-700 font-medium' : 'text-ink-700')}>{cl.title}</div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <MIcon size={9} className="text-ink-300" />
                      {cl.durationSeconds > 0 && (
                        <span className="text-[9px] text-ink-400">{Math.floor(cl.durationSeconds / 60)}m</span>
                      )}
                    </div>
                  </div>
                  {isActive && <ChevronRight size={12} className="text-jade-500" />}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
