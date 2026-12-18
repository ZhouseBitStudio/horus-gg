import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import type { Lang } from '../types';

interface LazyYouTubePlayerProps {
  videoId: string;
  title: string;
  badgeText: string;
  accentColor?: string;
  /** Theme-aware text color for the badge; falls back to accentColor. */
  accentTextColor?: string;
  lang: Lang;
}

interface YTPlayerInstance {
  getCurrentTime?: () => number;
  destroy?: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement | string,
        opts: {
          videoId: string;
          host?: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (e: { target: YTPlayerInstance }) => void;
            onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
          };
        }
      ) => YTPlayerInstance;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

// Pick black or white label text for a filled button so the accent always
// keeps a readable contrast (e.g. dark Valorant red needs white text).
function loadYouTubeIframeAPI(): Promise<void> {
  if (window.YT?.Player) return Promise.resolve();

  return new Promise((resolve) => {
    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevReady) prevReady();
      resolve();
    };
    if (!existing) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    }
  });
}

/**
 * Best-of-both-worlds YouTube Player:
 * - Zero network requests (no iframe, no thumbnail, no YT script) until clicked.
 * - Resets to unloaded state on every page reload.
 * - Uses standard youtube.com embed + IFrame API to save & resume playback from the exact second.
 */
export const LazyYouTubePlayer: React.FC<LazyYouTubePlayerProps> = ({
  videoId,
  title,
  badgeText,
  accentColor = '#0284c7',
  accentTextColor,
  lang,
}) => {
  const storageKey = `horus_yt_pos_${videoId}`;
  const [loaded, setLoaded] = useState(false);
  const [savedSeconds, setSavedSeconds] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      const val = raw ? parseFloat(raw) : 0;
      return Number.isFinite(val) && val > 2 ? Math.floor(val) : 0;
    } catch {
      return 0;
    }
  });
  const [startFromZero, setStartFromZero] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  const playerHostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);

  useEffect(() => {
    if (!loaded) return;

    let cancelled = false;
    let intervalId: number | null = null;
    const startSec = startFromZero ? 0 : savedSeconds;

    const failTimer = window.setTimeout(() => {
      if (!cancelled && !playerRef.current) setLoadFailed(true);
    }, 12000);

    loadYouTubeIframeAPI().then(() => {
      if (cancelled || !playerHostRef.current || !window.YT?.Player) return;

      playerRef.current = new window.YT.Player(playerHostRef.current, {
        videoId,
        host: 'https://www.youtube.com',
        playerVars: {
          autoplay: 1,
          rel: 0,
          start: startSec,
          enablejsapi: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (e) => {
            intervalId = window.setInterval(() => {
              const t = e.target.getCurrentTime?.();
              if (typeof t === 'number' && t > 1) {
                localStorage.setItem(storageKey, String(Math.floor(t)));
                setSavedSeconds(Math.floor(t));
              }
            }, 3000);
          },
          onStateChange: (e) => {
            const t = e.target.getCurrentTime?.();
            if (typeof t === 'number' && t > 1) {
              localStorage.setItem(storageKey, String(Math.floor(t)));
              setSavedSeconds(Math.floor(t));
            }
          },
        },
      });
    });

    return () => {
      cancelled = true;
      window.clearTimeout(failTimer);
      if (intervalId) window.clearInterval(intervalId);
      try {
        const t = playerRef.current?.getCurrentTime?.();
        if (typeof t === 'number' && t > 1) {
          localStorage.setItem(storageKey, String(Math.floor(t)));
        }
        playerRef.current?.destroy?.();
      } catch {
        // ignore
      }
      playerRef.current = null;
    };
  }, [loaded, videoId, startFromZero, storageKey]);

  if (loaded && loadFailed) {
    return (
      <div className="hg-card aspect-video min-h-[200px] p-5 flex flex-col items-center justify-center text-center gap-3">
        <p className="text-sm font-semibold">{lang !== 'en' ? 'الفيديو ما حمّلش هنا.' : 'The video did not load here.'}</p>
        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {lang !== 'en' ? 'جرّب تاني، أو افتحه على يوتيوب على طول.' : 'Try again, or open it directly on YouTube.'}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            className="hg-btn-primary cursor-pointer"
            onClick={() => { setLoadFailed(false); setLoaded(false); window.setTimeout(() => setLoaded(true), 50); }}
          >
            {lang !== 'en' ? 'حاول تاني' : 'Try again'}
          </button>
          <a
            className="hg-btn-quiet"
            href={`https://www.youtube.com/watch?v=${videoId}`}
            target="_blank"
            rel="noreferrer"
          >
            {lang !== 'en' ? 'افتح على يوتيوب' : 'Open on YouTube'}
          </a>
        </div>
      </div>
    );
  }

  if (loaded) {
    return (
      <div className="rounded-md overflow-hidden bg-black aspect-video">
        <div ref={playerHostRef} className="w-full h-full" />
      </div>
    );
  }

  return (
    <div
      className="hg-card p-4 sm:p-6 aspect-video min-h-[210px] flex flex-col items-center justify-center text-center gap-3"
      style={{
        color: 'var(--text-primary)',
      }}
    >
      <div className="flex items-center gap-2 flex-wrap justify-center">
        <span className="hg-chip">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: accentColor }} aria-hidden />
          <span style={{ color: accentTextColor || 'var(--text-secondary)' }}>{badgeText}</span>
        </span>
        {savedSeconds > 0 && (
          <span className="hg-chip tabular-nums">
            {lang !== 'en'
              ? `متوقف عند ${formatTime(savedSeconds)}`
              : `Paused at ${formatTime(savedSeconds)}`}
          </span>
        )}
      </div>

      <div className="font-display text-sm sm:text-base font-bold max-w-md leading-snug line-clamp-2 break-words">
        {title}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            setStartFromZero(false);
            setLoaded(true);
          }}
          className="hg-btn-primary cursor-pointer"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>
            {savedSeconds > 0
              ? lang !== 'en'
                ? `كمّل من ${formatTime(savedSeconds)}`
                : `Resume (${formatTime(savedSeconds)})`
              : lang !== 'en'
              ? 'تشغيل الفيديو'
              : 'Play video'}
          </span>
        </button>

        {savedSeconds > 0 && (
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem(storageKey);
              setSavedSeconds(0);
              setStartFromZero(true);
              setLoaded(true);
            }}
            aria-label={lang !== 'en' ? 'ابدأ الفيديو من الأول' : 'Start the video from the beginning'}
            className="hg-btn-quiet cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{lang !== 'en' ? 'من الأول' : 'From start'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
