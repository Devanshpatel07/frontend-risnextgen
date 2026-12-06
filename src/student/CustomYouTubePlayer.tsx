'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize } from 'lucide-react';
import { formatDurationSeconds } from '@/utils/format';

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<void> | null = null;

function loadYouTubeIframeApi(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.YT?.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<void>((resolve, reject) => {
    let settled = false;
    const finishOk = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timeoutId);
      clearInterval(pollId);
      resolve();
    };
    const finishErr = (err: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeoutId);
      clearInterval(pollId);
      ytApiPromise = null;
      reject(err);
    };

    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevCallback) prevCallback();
      if (window.YT?.Player) finishOk();
    };

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existing) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => finishErr(new Error('Failed to load YouTube IFrame API.'));
      document.body.appendChild(tag);
    }

    const pollId = window.setInterval(() => {
      if (window.YT?.Player) finishOk();
    }, 150);

    const timeoutId = window.setTimeout(() => {
      finishErr(new Error('YouTube API timed out.'));
    }, 6500);
  });
  return ytApiPromise;
}

interface CustomYouTubePlayerProps {
  youtubeVideoId: string;
  initialSeconds?: number;
  watermarkText?: string;
  onSaveProgress?: (lastPositionSeconds: number, watchedDeltaSeconds: number) => void;
  onAutoComplete?: () => void;
}

export function CustomYouTubePlayer({
  youtubeVideoId,
  initialSeconds = 0,
  watermarkText,
  onSaveProgress,
  onAutoComplete
}: CustomYouTubePlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const completedFiredRef = useRef(false);
  const lastSavedTickRef = useRef(0);
  const initialSecondsRef = useRef(initialSeconds);
  const pendingPlayRef = useRef(false);

  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(initialSeconds);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fallbackEmbed, setFallbackEmbed] = useState(false);
  const [embedBlockedCode, setEmbedBlockedCode] = useState<number | null>(null);

  const onSaveRef = useRef(onSaveProgress);
  const onCompleteRef = useRef(onAutoComplete);
  onSaveRef.current = onSaveProgress;
  onCompleteRef.current = onAutoComplete;
  initialSecondsRef.current = initialSeconds;

  useEffect(() => {
    let mounted = true;
    completedFiredRef.current = false;
    lastSavedTickRef.current = 0;
    pendingPlayRef.current = false;
    setReady(false);
    setPlaying(false);
    setFallbackEmbed(false);
    setEmbedBlockedCode(null);

    const readinessTimeout = window.setTimeout(() => {
      if (mounted && !playerRef.current?.getPlayerState) {
        setFallbackEmbed(true);
      }
    }, 6500);

    loadYouTubeIframeApi()
      .then(() => {
        if (!mounted || !hostRef.current || !window.YT?.Player) return;

        hostRef.current.innerHTML = '';
        const mountEl = document.createElement('div');
        mountEl.className = 'w-full h-full';
        hostRef.current.appendChild(mountEl);

        playerRef.current = new window.YT.Player(mountEl, {
          width: '100%',
          height: '100%',
          videoId: youtubeVideoId,
          host: 'https://www.youtube.com',
          playerVars: {
            controls: 0,
            modestbranding: 1,
            rel: 0,
            iv_load_policy: 3,
            disablekb: 1,
            playsinline: 1,
            enablejsapi: 1,
            origin: typeof window !== 'undefined' ? window.location.origin : undefined
          },
          events: {
            onReady: (event: any) => {
              if (!mounted) return;
              clearTimeout(readinessTimeout);
              setReady(true);
              const iframe = event.target?.getIframe?.();
              if (iframe) {
                iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
                iframe.setAttribute(
                  'allow',
                  'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
                );
                iframe.style.width = '100%';
                iframe.style.height = '100%';
              }
              const dur = Number(event.target.getDuration() || 0);
              if (dur > 0) setDuration(dur);
              const startSec = initialSecondsRef.current;
              if (startSec > 3) {
                event.target.seekTo(startSec, true);
                setCurrentTime(startSec);
              }
              if (pendingPlayRef.current) {
                pendingPlayRef.current = false;
                event.target.playVideo?.();
              }
            },
            onStateChange: (event: any) => {
              if (!mounted) return;
              const YTState = window.YT?.PlayerState;
              if (!YTState) return;
              if (event.data === YTState.PLAYING) {
                setPlaying(true);
                const dur = Number(event.target.getDuration() || 0);
                if (dur > 0) setDuration(dur);
              } else {
                setPlaying(false);
                if (event.data === YTState.ENDED && !completedFiredRef.current) {
                  completedFiredRef.current = true;
                  onCompleteRef.current?.();
                }
              }
            },
            onError: (event: any) => {
              if (!mounted) return;
              clearTimeout(readinessTimeout);
              const code = Number(event?.data || 0);
              if (code === 100 || code === 101 || code === 150) {
                setEmbedBlockedCode(code);
              } else {
                setFallbackEmbed(true);
              }
            }
          }
        });
      })
      .catch(() => {
        if (mounted) {
          clearTimeout(readinessTimeout);
          setFallbackEmbed(true);
        }
      });

    return () => {
      mounted = false;
      clearTimeout(readinessTimeout);
      try {
        playerRef.current?.destroy?.();
      } catch {
        // Ignore cleanup errors
      }
      playerRef.current = null;
    };
  }, [youtubeVideoId]);

  // Progress polling, resume heartbeat & 90% auto-complete
  useEffect(() => {
    const timer = setInterval(() => {
      const p = playerRef.current;
      if (!p || typeof p.getCurrentTime !== 'function') return;
      const cur = Number(p.getCurrentTime() || 0);
      const dur = Number(p.getDuration() || 0);
      if (dur > 0) setDuration(dur);
      setCurrentTime(cur);

      if (playing) {
        const delta = Math.max(0, Math.round(cur - lastSavedTickRef.current));
        if (Math.abs(cur - lastSavedTickRef.current) >= 10) {
          lastSavedTickRef.current = cur;
          onSaveRef.current?.(Math.floor(cur), delta > 0 && delta < 30 ? delta : 10);
        }
        if (dur > 0 && cur / dur >= 0.9 && !completedFiredRef.current) {
          completedFiredRef.current = true;
          onCompleteRef.current?.();
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const togglePlay = () => {
    const p = playerRef.current;
    if (!p || !ready) {
      pendingPlayRef.current = true;
      return;
    }
    if (playing) {
      p.pauseVideo?.();
    } else {
      p.playVideo?.();
    }
  };

  const handleSeek = (nextSec: number) => {
    setCurrentTime(nextSec);
    playerRef.current?.seekTo?.(nextSec, true);
  };

  const handleToggleMute = () => {
    const p = playerRef.current;
    if (!p) return;
    if (muted) {
      p.unMute?.();
      setMuted(false);
    } else {
      p.mute?.();
      setMuted(true);
    }
  };

  const handleSpeedChange = (nextRate: number) => {
    setRate(nextRate);
    playerRef.current?.setPlaybackRate?.(nextRate);
  };

  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      containerRef.current.requestFullscreen?.().catch(() => {});
    }
  };

  if (embedBlockedCode !== null) {
    return (
      <div className="relative aspect-video bg-[#07152A] flex flex-col items-center justify-center text-center p-6 gap-3 text-white">
        <p className="text-sm font-semibold">
          This YouTube video has embedding restricted by its channel owner (Code {embedBlockedCode}).
        </p>
        <p className="text-xs text-blue-100/80 max-w-md">
          Admins can swap this lesson to another YouTube URL or upload an MP4 recording in Course Studio.
        </p>
        <a
          href={`https://www.youtube.com/watch?v=${encodeURIComponent(youtubeVideoId)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-xl bg-[#00A8F0] text-white text-xs font-bold hover:bg-[#1565C0] transition-colors"
        >
          Watch Lesson on YouTube
        </a>
      </div>
    );
  }

  if (fallbackEmbed) {
    const startSec = Math.max(0, Math.floor(initialSecondsRef.current || 0));
    const src = `https://www.youtube.com/embed/${encodeURIComponent(youtubeVideoId)}?rel=0&modestbranding=1&playsinline=1${startSec > 3 ? `&start=${startSec}` : ''}`;
    return (
      <div
        ref={containerRef}
        onContextMenu={(e) => e.preventDefault()}
        className="relative aspect-video bg-black overflow-hidden"
      >
        <iframe
          src={src}
          title="Course video player"
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
        {watermarkText && (
          <div className="pointer-events-none absolute top-3 right-3 z-20 px-2.5 py-1 rounded bg-black/50 text-white/70 text-[10px] font-mono">
            {watermarkText}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onContextMenu={(e) => e.preventDefault()}
      className="relative aspect-video bg-black select-none group overflow-hidden"
    >
      {/* YouTube iframe host */}
      <div
        ref={hostRef}
        className="w-full h-full pointer-events-none [&_iframe]:w-full [&_iframe]:h-full [&_iframe]:border-0"
      />

      {/* Transparent click-shield blocks native YouTube branding / copy-link context menu */}
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? 'Pause video' : 'Play video'}
        className="absolute inset-0 z-10 w-full h-full bg-transparent cursor-pointer flex items-center justify-center"
      >
        {!playing && (
          <span className="w-14 h-14 rounded-full bg-[#0B3A8C]/85 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105">
            <Play className="w-6 h-6 ml-0.5 fill-current" />
          </span>
        )}
      </button>

      {/* Dynamic Student Watermark */}
      {watermarkText && (
        <div className="pointer-events-none absolute top-3 right-3 z-20 px-2.5 py-1 rounded bg-black/50 text-white/70 text-[10px] font-mono">
          {watermarkText}
        </div>
      )}

      {/* Custom Bottom Player Control Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/90 via-black/70 to-transparent px-3 sm:px-4 pt-6 pb-2.5 text-white space-y-1.5"
      >
        {/* Seek Slider */}
        <input
          type="range"
          min={0}
          max={Math.max(1, Math.floor(duration || 1))}
          value={Math.min(Math.floor(currentTime), Math.max(1, Math.floor(duration || 1)))}
          onChange={(e) => handleSeek(Number(e.target.value))}
          aria-label="Seek video timeline"
          className="w-full h-1.5 accent-[#00A8F0] cursor-pointer"
        />

        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? 'Pause' : 'Play'}
              className="p-1 rounded hover:bg-white/15 cursor-pointer"
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? 'Unmute' : 'Mute'}
              className="p-1 rounded hover:bg-white/15 cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <span className="font-mono text-[11px] text-white/85">
              {formatDurationSeconds(currentTime)} / {formatDurationSeconds(duration)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={rate}
              onChange={(e) => handleSpeedChange(Number(e.target.value))}
              aria-label="Playback speed"
              className="bg-black/60 border border-white/25 rounded px-1.5 py-0.5 text-[11px] font-semibold cursor-pointer"
            >
              {[0.75, 1, 1.25, 1.5, 2].map((r) => (
                <option key={r} value={r}>
                  {r}x
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              className="p-1 rounded hover:bg-white/15 cursor-pointer"
            >
              {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
