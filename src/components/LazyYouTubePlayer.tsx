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
function readableTextOn(hex: string): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return '#010a13';
  const n = parseInt(m[1], 16);
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const lum = 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
  return lum > 0.18 ? '#010a13' : '#ffffff';
}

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

  const playerHostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);

  useEffect(() => {
    if (!loaded) return;

    let cancelled = false;
    let intervalId: number | null = null;
    const startSec = startFromZero ? 0 : savedSeconds;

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

  if (loaded) {
    return (
      <div className="rounded-2xl overflow-hidden bg-black aspect-video shadow-lg">
        <div ref={playerHostRef} className="w-full h-full" />
      </div>
    );
  }

  return (
    <div
      className="rounded-2xl p-6 aspect-video flex flex-col items-center justify-center text-center gap-3.5 border transition-colors"
      style={{
        backgroundColor: 'var(--bg-muted)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--text-primary)',
      }}
    >
      <div className="flex items-center gap-2 flex-wrap justify-center">
        <span
          className="px-3 py-1 rounded-full text-[11px] font-extrabold"
          style={{ backgroundColor: `${accentColor}20`, color: accentTextColor || accentColor }}
        >
          {badgeText}
        </span>
        {savedSeconds > 0 && (
          <span
            className="px-2.5 py-1 rounded-full text-[11px] font-bold"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--emerald-text) 15%, transparent)',
              color: 'var(--emerald-text)',
            }}
          >
            {lang !== 'en'
              ? `متوقف عند ${formatTime(savedSeconds)}`
              : `Paused at ${formatTime(savedSeconds)}`}
          </span>
        )}
      </div>

      <div className="text-sm sm:text-base font-extrabold max-w-xs leading-snug">
        {title}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            setStartFromZero(false);
            setLoaded(true);
          }}
          className="px-5 py-2.5 rounded-full font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer shadow-md hover:scale-105 transition-transform"
          style={{ backgroundColor: accentColor, color: readableTextOn(accentColor) }}
        >
          <Play className="w-4 h-4 fill-current" />
          <span>
            {savedSeconds > 0
              ? lang !== 'en'
                ? `استكمال (${formatTime(savedSeconds)})`
                : `Resume (${formatTime(savedSeconds)})`
              : lang !== 'en'
              ? 'تشغيل الفيديو'
              : 'Play Video'}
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
            title={lang !== 'en' ? 'ابدأ من الأول' : 'Start from 0:00'}
            className="p-2.5 rounded-full cursor-pointer"
            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
