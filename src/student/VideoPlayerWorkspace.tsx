'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Play,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  FileText,
  Download,
  Save,
  ShieldCheck,
  PanelRightClose,
  PanelRightOpen,
  Clock,
  AlertCircle,
  BookOpen
} from 'lucide-react';
import { ApiService } from '@/services/api';
import { CustomYouTubePlayer } from '@/student/CustomYouTubePlayer';
import { Course, CurriculumModule, Enrollment, Lesson, VideoSourceType } from '@/types/lms';
import { formatDurationSeconds } from '@/utils/format';

interface WorkspaceProps {
  courseSlug: string;
  initialLessonId?: string;
}

function resolveVideoStreamUrls(relativePlaybackUrl: string): {
  primaryUrl: string;
  fallbackUrl: string | null;
} {
  if (!relativePlaybackUrl) return { primaryUrl: '', fallbackUrl: null };
  if (relativePlaybackUrl.startsWith('http://') || relativePlaybackUrl.startsWith('https://')) {
    return { primaryUrl: relativePlaybackUrl, fallbackUrl: null };
  }
  const origin = (process.env.NEXT_PUBLIC_API_ORIGIN || '').trim().replace(/\/+$/, '');
  const isRemoteOrigin =
    Boolean(origin) && !origin.includes('localhost') && !origin.includes('127.0.0.1');
  if (isRemoteOrigin) {
    return {
      primaryUrl: `${origin}${relativePlaybackUrl}`,
      fallbackUrl: relativePlaybackUrl
    };
  }
  return { primaryUrl: relativePlaybackUrl, fallbackUrl: null };
}

export function VideoPlayerWorkspace({ courseSlug, initialLessonId }: WorkspaceProps) {
  const [course, setCourse] = useState<Course | null>(null);
  const [enrollment, setEnrollment] = useState<Partial<Enrollment> | null>(null);
  const [modules, setModules] = useState<CurriculumModule[]>([]);
  const [flatLessons, setFlatLessons] = useState<Lesson[]>([]);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [expandedModuleIds, setExpandedModuleIds] = useState<Record<string, boolean>>({});
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Playback authorization state
  const [sourceType, setSourceType] = useState<VideoSourceType>('external');
  const [youtubeVideoId, setYoutubeVideoId] = useState<string>('');
  const [playbackUrl, setPlaybackUrl] = useState<string>('');
  const [fallbackPlaybackUrl, setFallbackPlaybackUrl] = useState<string | null>(null);
  const [authorizingPlayback, setAuthorizingPlayback] = useState<boolean>(false);
  const [playbackError, setPlaybackError] = useState<string>('');
  const [watermarkText, setWatermarkText] = useState<string>('');
  const [resumePos, setResumePos] = useState<number>(0);
  const [notesDraft, setNotesDraft] = useState<string>('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSavedMsg, setNotesSavedMsg] = useState('');
  const [actionError, setActionError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastTrackedTimeRef = useRef<number>(0);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await ApiService.getCourseWorkspace(courseSlug);
      setCourse(res.course);
      setEnrollment(res.enrollment);
      const mods: CurriculumModule[] = res.modules || [];
      const lessons: Lesson[] = res.flatLessons || [];
      setModules(mods);
      setFlatLessons(lessons);

      const expandedInit: Record<string, boolean> = {};
      mods.forEach((m, idx) => {
        expandedInit[m._id] = idx === 0;
      });
      setExpandedModuleIds(expandedInit);

      const targetLessonId =
        initialLessonId ||
        (typeof res.enrollment?.lastAccessedLesson === 'string'
          ? res.enrollment.lastAccessedLesson
          : res.enrollment?.lastAccessedLesson?._id);

      const initialLesson =
        lessons.find((l) => l._id === targetLessonId) || lessons[0] || null;
      setActiveLesson(initialLesson);

      if (initialLesson) {
        const modOfLesson = mods.find((m) =>
          m.lessons.some((l) => String(l._id) === String(initialLesson._id))
        );
        if (modOfLesson) {
          setExpandedModuleIds((prev) => ({ ...prev, [modOfLesson._id]: true }));
        }
      }
    } catch (err) {
      setError((err as Error).message || 'Unable to load course workspace.');
    } finally {
      setLoading(false);
    }
  }, [courseSlug, initialLessonId]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const authorizeActiveLesson = useCallback(async (lesson: Lesson | null) => {
    if (!lesson) return;
    setSourceType('external');
    setYoutubeVideoId('');
    setPlaybackUrl('');
    setFallbackPlaybackUrl(null);
    setPlaybackError('');

    if (lesson.lessonType !== 'recorded') {
      setAuthorizingPlayback(false);
      return;
    }

    setAuthorizingPlayback(true);
    try {
      const res = await ApiService.authorizePlayback(lesson._id);
      setSourceType(res.sourceType || (res.youtubeVideoId ? 'youtube' : 'external'));
      setYoutubeVideoId(res.youtubeVideoId || '');
      const urls = resolveVideoStreamUrls(res.playbackUrl || '');
      setPlaybackUrl(urls.primaryUrl);
      setFallbackPlaybackUrl(urls.fallbackUrl);
      setWatermarkText(res.watermarkText || '');
      setResumePos(res.resumePositionSeconds || 0);
      lastTrackedTimeRef.current = res.resumePositionSeconds || 0;
    } catch (err) {
      setYoutubeVideoId('');
      setPlaybackUrl('');
      setFallbackPlaybackUrl(null);
      setPlaybackError((err as Error).message || 'No video recording linked to this lesson yet.');
    } finally {
      setAuthorizingPlayback(false);
    }
  }, []);

  // Authorize signed playback token whenever activeLesson changes
  useEffect(() => {
    if (!activeLesson) return;
    setNotesDraft(activeLesson.progress?.personalNotes || '');
    setNotesSavedMsg('');
    setActionError('');
    authorizeActiveLesson(activeLesson);
  }, [activeLesson?._id, authorizeActiveLesson]);

  const handleVideoElementError = async () => {
    if (fallbackPlaybackUrl && fallbackPlaybackUrl !== playbackUrl) {
      const nextUrl = fallbackPlaybackUrl;
      setFallbackPlaybackUrl(null);
      setPlaybackUrl(nextUrl);
      return;
    }
    let detail = 'Unable to load or decode this video stream.';
    if (playbackUrl) {
      try {
        const probe = await fetch(playbackUrl, { headers: { Range: 'bytes=0-1' } });
        if (!probe.ok && probe.status !== 206) {
          const data = await probe.json().catch(() => ({}));
          detail = data?.message || data?.error || `Video stream failed (HTTP ${probe.status}).`;
        }
      } catch {
        detail = 'Video stream connection failed. Check network or backend server availability.';
      }
    }
    setPlaybackUrl('');
    setPlaybackError(detail);
  };

  // Seek to last watched timestamp once video metadata loads
  const handleLoadedMetadata = () => {
    if (videoRef.current && resumePos > 2 && resumePos < videoRef.current.duration - 2) {
      videoRef.current.currentTime = resumePos;
    }
  };

  const syncWatchProgress = useCallback(
    async (lesson: Lesson, currentSec: number, deltaSec: number, markComplete?: boolean) => {
      try {
        const res = await ApiService.saveLessonProgress(lesson._id, {
          lastPositionSeconds: Math.floor(currentSec),
          watchedDeltaSeconds: Math.max(0, Math.floor(deltaSec)),
          ...(markComplete !== undefined ? { isCompleted: markComplete } : {})
        });
        setEnrollment((prev) =>
          prev ? { ...prev, progressPercent: res.enrollmentProgressPercent } : prev
        );
        if (markComplete !== undefined) {
          setFlatLessons((prev) =>
            prev.map((l) =>
              l._id === lesson._id
                ? {
                    ...l,
                    progress: { ...(l.progress || { lastPositionSeconds: 0, watchedSeconds: 0 }), isCompleted: markComplete }
                  }
                : l
            )
          );
          setActiveLesson((prev) =>
            prev && prev._id === lesson._id
              ? {
                  ...prev,
                  progress: { ...(prev.progress || { lastPositionSeconds: 0, watchedSeconds: 0 }), isCompleted: markComplete }
                }
              : prev
          );
        }
      } catch {
        // silent background sync
      }
    },
    []
  );

  // Periodic watch-time tracking while playing
  useEffect(() => {
    if (!activeLesson) return;
    const interval = setInterval(() => {
      const vid = videoRef.current;
      if (vid && !vid.paused && !vid.ended) {
        const current = vid.currentTime;
        const delta = Math.max(0, current - lastTrackedTimeRef.current);
        lastTrackedTimeRef.current = current;
        if (delta > 0) {
          syncWatchProgress(activeLesson, current, Math.min(delta, 30));
        }
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [activeLesson, syncWatchProgress]);

  const handleToggleComplete = async () => {
    if (!activeLesson) return;
    setActionError('');
    const nextState = !activeLesson.progress?.isCompleted;
    const currentSec = videoRef.current?.currentTime || activeLesson.progress?.lastPositionSeconds || 0;
    await syncWatchProgress(activeLesson, currentSec, 0, nextState);
  };

  const handleSaveNotes = async () => {
    if (!activeLesson) return;
    setActionError('');
    setNotesSavedMsg('');
    setSavingNotes(true);
    try {
      await ApiService.saveLessonProgress(activeLesson._id, {
        personalNotes: notesDraft
      });
      setNotesSavedMsg('Notes saved to MongoDB');
      setFlatLessons((prev) =>
        prev.map((l) =>
          l._id === activeLesson._id
            ? { ...l, progress: { ...(l.progress || { lastPositionSeconds: 0, watchedSeconds: 0, isCompleted: false }), personalNotes: notesDraft } }
            : l
        )
      );
    } catch (err) {
      setActionError((err as Error).message || 'Failed to save personal notes.');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDownloadResource = async (lessonId: string, idx: number, title: string) => {
    setActionError('');
    try {
      const response = await fetch(`/api/lessons/${lessonId}/resource/${idx}`, {
        credentials: 'include'
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.message || 'Unable to download resource.');
      }
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = title || 'lesson-resource.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      setActionError((err as Error).message || 'Failed to download resource file.');
    }
  };

  const currentIdx = activeLesson
    ? flatLessons.findIndex((l) => l._id === activeLesson._id)
    : -1;
  const prevLesson = currentIdx > 0 ? flatLessons[currentIdx - 1] : null;
  const nextLesson =
    currentIdx >= 0 && currentIdx < flatLessons.length - 1 ? flatLessons[currentIdx + 1] : null;

  if (loading) {
    return (
      <div className="py-20 text-center text-sm text-[#5B6B82]">
        Loading interactive LMS workspace...
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="bg-white rounded-xl p-8 sm:p-10 border border-rose-200 text-center">
        <h2 className="font-heading font-bold text-2xl text-[#0A1A33] mb-2">
          Course Access Restricted
        </h2>
        <p className="text-sm text-[#5B6B82]">{error || 'Enrollment required.'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Course Progress Top Bar */}
      <div className="bg-white rounded-2xl p-5 border border-[#D8E8F8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-[#00A8F0] uppercase tracking-wider">
            {course.categoryName} &bull; {course.mode}
          </span>
          <h1 className="font-heading font-bold text-2xl text-[#0A1A33] mt-0.5">{course.title}</h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="min-w-[160px]">
            <div className="flex justify-between text-xs font-bold mb-1">
              <span className="text-[#5B6B82]">Course Completion</span>
              <span className="text-[#0B3A8C]">{enrollment?.progressPercent ?? 0}%</span>
            </div>
            <div className="w-full h-2 bg-[#EAF5FF] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0B3A8C] to-[#00A8F0] transition-all"
                style={{ width: `${enrollment?.progressPercent ?? 0}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSidebarCollapsed((v) => !v)}
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#D8E8F8] text-xs font-semibold text-[#0B3A8C] hover:bg-[#EAF5FF] cursor-pointer"
          >
            {sidebarCollapsed ? (
              <>
                <PanelRightOpen className="w-4 h-4" />
                <span>Show Modules</span>
              </>
            ) : (
              <>
                <PanelRightClose className="w-4 h-4" />
                <span>Hide Modules</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Video & Lesson Notes Area */}
        <div className={`${sidebarCollapsed ? 'lg:col-span-12' : 'lg:col-span-8'} space-y-6`}>
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 sm:p-6">
            {/* Protected Video Player / Reading & Lab Header */}
            {activeLesson?.lessonType !== 'recorded' ? (
              <div className="rounded-2xl bg-gradient-to-br from-[#0A1A33] to-[#0B3A8C] text-white p-7 mb-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                  <BookOpen className="w-6 h-6 text-[#00A8F0]" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                    {activeLesson?.lessonType === 'lab' ? 'Hands-On Guided Lab' : 'Reading Module'}
                  </span>
                  <h3 className="font-heading font-bold text-xl mt-0.5">{activeLesson?.title}</h3>
                  <p className="text-xs text-blue-100/90 mt-1">
                    Review the lesson notes and download the reference material below, then click Mark Complete.
                  </p>
                </div>
              </div>
            ) : (
              <div
                className="relative aspect-video w-full rounded-xl overflow-hidden bg-[#07152A] mb-5 select-none"
                onContextMenu={(e) => e.preventDefault()}
              >
                {sourceType === 'youtube' && youtubeVideoId && activeLesson ? (
                  <CustomYouTubePlayer
                    key={activeLesson._id}
                    youtubeVideoId={youtubeVideoId}
                    initialSeconds={resumePos}
                    watermarkText={watermarkText}
                    onSaveProgress={(curSec, deltaSec) => {
                      syncWatchProgress(activeLesson, curSec, deltaSec);
                    }}
                    onAutoComplete={() => {
                      if (!activeLesson.progress?.isCompleted) {
                        syncWatchProgress(activeLesson, activeLesson.durationSeconds || 0, 10, true);
                      }
                    }}
                  />
                ) : playbackUrl ? (
                  <>
                    <video
                      key={`${activeLesson?._id || 'vid'}:${playbackUrl}`}
                      ref={videoRef}
                      src={playbackUrl}
                      controls
                      playsInline
                      preload="metadata"
                      controlsList="nodownload"
                      disablePictureInPicture
                      onLoadedMetadata={handleLoadedMetadata}
                      onError={handleVideoElementError}
                      onTimeUpdate={() => {
                        if (!activeLesson || !videoRef.current) return;
                        const dur = videoRef.current.duration;
                        const cur = videoRef.current.currentTime;
                        if (dur > 0 && cur / dur >= 0.9 && !activeLesson.progress?.isCompleted) {
                          syncWatchProgress(activeLesson, cur, 5, true);
                        }
                      }}
                      onPause={() => {
                        if (activeLesson && videoRef.current) {
                          syncWatchProgress(activeLesson, videoRef.current.currentTime, 5);
                        }
                      }}
                      onEnded={() => {
                        if (activeLesson && videoRef.current) {
                          syncWatchProgress(activeLesson, videoRef.current.duration, 10, true);
                        }
                      }}
                      className="w-full h-full object-contain bg-black"
                    />
                    {watermarkText && (
                      <div className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded-md bg-black/45 text-white/75 text-[11px] font-mono">
                        {watermarkText}
                      </div>
                    )}
                    <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/55 text-emerald-300 text-[11px] font-semibold flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Protected Stream</span>
                    </div>
                  </>
                ) : playbackError ? (
                  <div className="w-full h-full flex flex-col items-center justify-center text-rose-200 p-6 text-center gap-2.5">
                    <AlertCircle className="w-9 h-9 text-rose-400" />
                    <p className="text-sm font-semibold max-w-md">{playbackError}</p>
                    <p className="text-xs text-blue-100/75 max-w-md">
                      You can retry playback or review lesson notes &amp; resources below.
                    </p>
                    {activeLesson && (
                      <button
                        type="button"
                        onClick={() => authorizeActiveLesson(activeLesson)}
                        className="mt-1 px-4 py-2 rounded-xl bg-[#00A8F0] text-white text-xs font-bold hover:bg-[#1565C0] cursor-pointer transition-colors"
                      >
                        Retry Video
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-blue-100 p-6 text-center">
                    <Play className="w-10 h-10 text-[#00A8F0] mb-2" />
                    <p className="text-sm font-semibold">
                      {authorizingPlayback
                        ? 'Authorizing encrypted session playback...'
                        : 'Preparing course video...'}
                    </p>
                  </div>
                )}
              </div>
            )}

            {actionError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            {activeLesson && (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E1ECF8]">
                  <div>
                    <h2 className="font-heading font-bold text-2xl text-[#0A1A33]">
                      {activeLesson.title}
                    </h2>
                    <div className="text-xs text-[#5B6B82] mt-1 flex flex-wrap items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#00A8F0]" />
                        {activeLesson.durationLabel}
                      </span>
                      {activeLesson.speakerName && (
                        <span>Mentor: {activeLesson.speakerName}</span>
                      )}
                      {resumePos > 5 && (
                        <span className="text-[#1565C0] font-semibold">
                          Resumed from {formatDurationSeconds(resumePos)}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleComplete}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all shrink-0 ${
                      activeLesson.progress?.isCompleted
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-[#0B3A8C] text-white hover:bg-[#1565C0]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {activeLesson.progress?.isCompleted ? 'Completed' : 'Mark Complete'}
                    </span>
                  </button>
                </div>

                {/* Previous / Next Navigation */}
                <div className="flex items-center justify-between gap-3 py-4 border-b border-[#E1ECF8]">
                  <button
                    type="button"
                    disabled={!prevLesson}
                    onClick={() => prevLesson && setActiveLesson(prevLesson)}
                    className="px-4 py-2 rounded-xl border border-[#D8E8F8] text-xs font-semibold text-[#0B3A8C] hover:bg-[#EAF5FF] disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous Lesson</span>
                  </button>

                  <button
                    type="button"
                    disabled={!nextLesson}
                    onClick={() => nextLesson && setActiveLesson(nextLesson)}
                    className="px-4 py-2 rounded-xl bg-[#EAF5FF] text-xs font-semibold text-[#0B3A8C] hover:bg-[#d5ecfe] disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Next Lesson</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Lesson Overview & PDF Resources */}
                <div className="pt-5 space-y-5">
                  {activeLesson.notesContent && (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#0A1A33] mb-2">
                        Lesson Summary &amp; Key Takeaways
                      </h3>
                      <p className="text-sm text-[#5B6B82] whitespace-pre-line leading-relaxed">
                        {activeLesson.notesContent}
                      </p>
                    </div>
                  )}

                  {activeLesson.resources && activeLesson.resources.length > 0 && (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#0A1A33] mb-2">
                        Course Resources &amp; PDFs
                      </h3>
                      <div className="flex flex-wrap gap-2.5">
                        {activeLesson.resources.map((res, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleDownloadResource(activeLesson._id, idx, res.title)}
                            className="px-3.5 py-2.5 rounded-xl bg-[#F8FBFE] border border-[#D8E8F8] hover:border-[#00A8F0] hover:bg-[#EAF5FF] text-xs font-semibold text-[#0A1A33] flex items-center gap-2 cursor-pointer transition-colors"
                          >
                            <FileText className="w-4 h-4 text-[#00A8F0]" />
                            <span>{res.title}</span>
                            {res.fileSizeLabel && (
                              <span className="text-[#5B6B82]">({res.fileSizeLabel})</span>
                            )}
                            <Download className="w-3.5 h-3.5 text-[#1565C0]" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Student Personal Notes */}
                  <div className="pt-4 border-t border-[#E1ECF8]">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#0A1A33]">
                        My Personal Lesson Notes
                      </h3>
                      {notesSavedMsg && (
                        <span className="text-xs font-semibold text-emerald-700">
                          {notesSavedMsg}
                        </span>
                      )}
                    </div>
                    <textarea
                      rows={4}
                      placeholder="Write your notes, commands, or timestamps for this lesson..."
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      className="w-full p-3.5 rounded-2xl border border-[#D8E8F8] text-sm focus:ring-2 focus:ring-[#00A8F0] focus:outline-none mb-2.5"
                    />
                    <button
                      type="button"
                      disabled={savingNotes}
                      onClick={handleSaveNotes}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B3A8C] text-white text-xs font-bold hover:bg-[#1565C0] cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{savingNotes ? 'Saving...' : 'Save Notes'}</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Collapsible Modules & Lesson Playlist Sidebar */}
        {!sidebarCollapsed && (
          <div className="lg:col-span-4 bg-white rounded-xl border border-[#E2E8F0] p-4 sm:p-5 space-y-3">
            <h3 className="font-heading font-bold text-xl text-[#0A1A33] pb-3 border-b border-[#E1ECF8]">
              Course Modules ({modules.length})
            </h3>

            {modules.map((mod) => {
              const isOpen = Boolean(expandedModuleIds[mod._id]);
              return (
                <div
                  key={mod._id}
                  className="rounded-2xl border border-[#E1ECF8] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedModuleIds((prev) => ({ ...prev, [mod._id]: !prev[mod._id] }))
                    }
                    className="w-full p-3.5 bg-[#F8FBFE] text-left flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="font-heading font-bold text-sm text-[#0B3A8C]">
                      {mod.title}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#0B3A8C] transition-transform shrink-0 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="divide-y divide-[#E1ECF8] bg-white">
                      {mod.lessons.map((lesson) => {
                        const isSelected = activeLesson?._id === lesson._id;
                        const isDone = lesson.progress?.isCompleted;
                        return (
                          <button
                            key={lesson._id}
                            type="button"
                            onClick={() => setActiveLesson(lesson)}
                            className={`w-full p-3 text-left flex items-start gap-2.5 text-xs transition-colors cursor-pointer ${
                              isSelected ? 'bg-[#EAF5FF]' : 'hover:bg-slate-50'
                            }`}
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                            )}
                            <div className="min-w-0 flex-1">
                              <div
                                className={`font-semibold line-clamp-2 ${
                                  isSelected ? 'text-[#0B3A8C]' : 'text-[#0A1A33]'
                                }`}
                              >
                                {lesson.title}
                              </div>
                              <div className="text-[11px] text-[#5B6B82] mt-0.5">
                                {lesson.durationLabel}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
