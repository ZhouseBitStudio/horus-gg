import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Pause, Play, Volume2 } from 'lucide-react';
import type { Lang } from '../types';

interface SyncSegment {
  start: number;
  end: number;
  text: string;
}

interface SyncPayload {
  champion?: string;
  language?: string;
  duration?: number;
  segments: SyncSegment[];
}

const REGION_R2_SLUGS: Record<string, string> = {
  ionia: 'ionia',
  demacia: 'demacia',
  noxus: 'noxus',
  freljord: 'freljord',
  piltover: 'piltover',
  zaun: 'zaun',
  shurima: 'shurima',
  targon: 'mount-targon',
  ixtal: 'ixtal',
  bilgewater: 'bilgewater',
  shadowisles: 'shadow-isles',
  void: 'void',
  bandle: 'bandle-city',
};

const AUDIO_BASE = 'https://audio.sobekgg.com/regions';

const formatTime = (sec: number): string => {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
};

interface RegionAudioStoryProps {
  regionId: string;
  regionLabel: string;
  regionColor: string;
  lang: Lang;
  fallbackParagraphs: string[];
}

export const RegionAudioStory: React.FC<RegionAudioStoryProps> = ({
  regionId,
  regionLabel,
  regionColor,
  lang,
  fallbackParagraphs,
}) => {
  const ar = lang !== 'en';
  const r2Slug = REGION_R2_SLUGS[regionId];
  const [storyLang, setStoryLang] = useState<'ar' | 'en' | 'de'>(
    lang === 'en' ? 'en' : 'ar'
  );
  const [segments, setSegments] = useState<SyncSegment[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioError, setAudioError] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeSegRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    setStoryLang(lang === 'en' ? 'en' : 'ar');
  }, [lang]);

  useEffect(() => {
    if (!r2Slug) {
      setSegments(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setAudioError(false);

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    fetch(`${AUDIO_BASE}/${r2Slug}/${storyLang}.json`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data: SyncPayload) => {
        if (cancelled) return;
        const list = Array.isArray(data?.segments) ? data.segments : [];
        setSegments(list.length > 0 ? list : null);
        if (typeof data?.duration === 'number' && data.duration > 0) {
          setDuration(data.duration);
        }
      })
      .catch(() => {
        if (!cancelled) setSegments(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [r2Slug, storyLang]);

  const activeIndex = useMemo(() => {
    if (!segments || currentTime <= 0) return -1;
    for (let i = 0; i < segments.length; i += 1) {
      if (currentTime >= segments[i].start && currentTime <= segments[i].end) {
        return i;
      }
    }
    return -1;
  }, [segments, currentTime]);

  useEffect(() => {
    if (playing && activeIndex >= 0 && activeSegRef.current) {
      activeSegRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [playing, activeIndex]);

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el || !r2Slug) return;
    if (el.paused) {
      el.play().catch(() => setAudioError(true));
    } else {
      el.pause();
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = Number(e.target.value);
    setCurrentTime(next);
    if (audioRef.current) {
      audioRef.current.currentTime = next;
    }
  };

  const jumpTo = (sec: number) => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = sec;
    setCurrentTime(sec);
    if (el.paused) {
      el.play().catch(() => setAudioError(true));
    }
  };

  const audioSrc = r2Slug ? `${AUDIO_BASE}/${r2Slug}/${storyLang}.mp3` : '';

  return (
    <article
      className="riot-panel p-5 sm:p-6 space-y-5"
      style={{ borderTop: `3px solid ${regionColor}` }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg sm:text-xl font-black flex items-center gap-2">
          <BookOpen className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />
          {ar ? `حكاية ${regionLabel} بالتفصيل` : `${regionLabel}: the story in detail`}
        </h3>

        {r2Slug && (
          <div
            className="inline-flex rounded-lg border p-0.5 text-xs font-bold"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}
          >
            <button
              type="button"
              onClick={() => setStoryLang('ar')}
              className="px-2.5 py-1 rounded-md transition-colors cursor-pointer"
              style={{
                backgroundColor: storyLang === 'ar' ? regionColor : 'transparent',
                color: storyLang === 'ar' ? '#fff' : 'var(--text-secondary)',
              }}
            >
              عربي
            </button>
            <button
              type="button"
              onClick={() => setStoryLang('en')}
              className="px-2.5 py-1 rounded-md transition-colors cursor-pointer"
              style={{
                backgroundColor: storyLang === 'en' ? regionColor : 'transparent',
                color: storyLang === 'en' ? '#fff' : 'var(--text-secondary)',
              }}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setStoryLang('de')}
              className="px-2.5 py-1 rounded-md transition-colors cursor-pointer"
              style={{
                backgroundColor: storyLang === 'de' ? regionColor : 'transparent',
                color: storyLang === 'de' ? '#fff' : 'var(--text-secondary)',
              }}
            >
              DE
            </button>
          </div>
        )}
      </div>

      {r2Slug && !audioError && (
        <div
          className="rounded-xl border p-3 sm:p-4 flex flex-wrap items-center gap-3"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}
        >
          <audio
            ref={audioRef}
            src={audioSrc}
            preload="none"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration;
              if (Number.isFinite(d) && d > 0) setDuration(d);
            }}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onError={() => setAudioError(true)}
          />
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? (ar ? 'إيقاف مؤقت' : 'Pause') : ar ? 'تشغيل القصة الصوتية' : 'Play story audio'}
            className="w-10 h-10 rounded-full shrink-0 grid place-items-center text-white cursor-pointer transition-transform active:scale-95"
            style={{ backgroundColor: regionColor }}
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ms-0.5" />}
          </button>

          <div className="min-w-[160px] flex-1 space-y-1">
            <div className="flex items-center justify-between text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
              <span className="inline-flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5" style={{ color: 'var(--brand-gold)' }} />
                {ar ? 'استمع لحكاية المنطقة' : 'Listen to the region story'}
              </span>
              <span className="tabular-nums">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.5}
              value={Math.min(currentTime, duration || 100)}
              onChange={handleSeek}
              className="w-full accent-amber-500 cursor-pointer h-1.5"
              aria-label={ar ? 'تقديم أو تأخير الصوت' : 'Seek audio'}
            />
          </div>
        </div>
      )}

      {segments ? (
        <div
          dir={storyLang === 'ar' ? 'rtl' : 'ltr'}
          className="max-w-none space-y-2 text-sm sm:text-base leading-8"
          style={{ color: 'var(--text-primary)' }}
        >
          {segments.map((seg, i) => {
            const isActive = i === activeIndex;
            return (
              <p
                key={`${seg.start}-${i}`}
                ref={isActive ? activeSegRef : undefined}
                onClick={() => jumpTo(seg.start)}
                className="cursor-pointer rounded-md px-2 py-1 transition-colors hover:bg-white/5"
                style={{
                  backgroundColor: isActive ? `${regionColor}22` : 'transparent',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontWeight: isActive ? 700 : 400,
                }}
              >
                {seg.text}
              </p>
            );
          })}
        </div>
      ) : (
        <div className="max-w-none space-y-4">
          {loading ? (
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              {ar ? 'جاري تحميل القصة...' : 'Loading story...'}
            </p>
          ) : (
            fallbackParagraphs.map((paragraph, index) => (
              <p
                key={index}
                className="text-sm sm:text-base leading-8 whitespace-pre-line"
                style={{ color: 'var(--text-primary)' }}
              >
                {paragraph}
              </p>
            ))
          )}
        </div>
      )}
    </article>
  );
};
