import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  BookOpen,
  Headphones,
  Pause,
  Play,
  ScrollText,
} from 'lucide-react';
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
const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 2] as const;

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

  const [readerOpen, setReaderOpen] = useState(false);
  const [storyLang, setStoryLang] = useState<'ar' | 'en' | 'de'>(
    lang === 'en' ? 'en' : 'ar'
  );
  const [segments, setSegments] = useState<SyncSegment[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<(typeof PLAYBACK_RATES)[number]>(1);
  const [autoScroll, setAutoScroll] = useState(true);
  const [audioError, setAudioError] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeSegRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    setStoryLang(lang === 'en' ? 'en' : 'ar');
  }, [lang]);

  // Reset reader when switching region
  useEffect(() => {
    setReaderOpen(false);
    setIsPlaying(false);
    setCurrentTime(0);
    setAudioError(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [regionId]);

  useEffect(() => {
    if (!r2Slug) {
      setSegments(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setIsPlaying(false);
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

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Lock body scroll when full-page reader is open
  useEffect(() => {
    if (!readerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [readerOpen]);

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
    if (readerOpen && isPlaying && autoScroll && activeIndex >= 0 && activeSegRef.current) {
      activeSegRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [readerOpen, isPlaying, autoScroll, activeIndex]);

  const handleTogglePlay = () => {
    const el = audioRef.current;
    if (!el || !r2Slug) return;
    if (el.paused) {
      el.playbackRate = playbackRate;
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

  const skipBy = (delta: number) => {
    const el = audioRef.current;
    if (!el) return;
    const next = Math.max(0, Math.min(duration || el.duration || 0, el.currentTime + delta));
    el.currentTime = next;
    setCurrentTime(next);
  };

  const jumpTo = (sec: number) => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = sec;
    setCurrentTime(sec);
    if (el.paused) {
      el.playbackRate = playbackRate;
      el.play().catch(() => setAudioError(true));
    }
  };

  const cycleRate = () => {
    const idx = PLAYBACK_RATES.indexOf(playbackRate);
    const next = PLAYBACK_RATES[(idx + 1) % PLAYBACK_RATES.length];
    setPlaybackRate(next);
  };

  const audioSrc = r2Slug ? `${AUDIO_BASE}/${r2Slug}/${storyLang}.mp3` : '';
  const activeIsAr = storyLang === 'ar';

  return (
    <>
      {/* Inline Region Summary Card with Button to Open Standalone Reader */}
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
            <button
              type="button"
              onClick={() => setReaderOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold text-white cursor-pointer transition-transform active:scale-95"
              style={{ backgroundColor: regionColor }}
            >
              <Headphones className="w-4 h-4" />
              <span>{ar ? 'افتح القصة الصوتية كاملة' : 'Open full audio story'}</span>
            </button>
          )}
        </div>

        <div className="max-w-none space-y-4">
          {fallbackParagraphs.map((paragraph, index) => (
            <p
              key={index}
              className="text-sm sm:text-base leading-8 whitespace-pre-line"
              style={{ color: 'var(--text-primary)' }}
            >
              {paragraph}
            </p>
          ))}
        </div>
      </article>

      {/* Dedicated Full-Page Story Reader rendered in document.body portal to avoid z-index/stacking overlap */}
      {readerOpen && r2Slug && createPortal(
        <div
          className="fixed inset-0 z-[9999] overflow-y-auto"
          style={{ backgroundColor: '#0b0f14', color: '#f1f5f9' }}
          role="dialog"
          aria-modal="true"
          aria-label={ar ? `قصة ${regionLabel}` : `${regionLabel} story`}
        >
          <audio
            ref={audioRef}
            src={audioSrc}
            preload="metadata"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            onLoadedMetadata={(e) => {
              e.currentTarget.playbackRate = playbackRate;
              const d = e.currentTarget.duration;
              if (Number.isFinite(d) && d > 0) setDuration(d);
            }}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onError={() => setAudioError(true)}
          />

          {/* Top Bar */}
          <header
            className="sticky top-0 z-30 border-b backdrop-blur-md"
            style={{
              backgroundColor: 'rgba(11,15,20,0.9)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="max-w-4xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    if (audioRef.current) audioRef.current.pause();
                    setIsPlaying(false);
                    setReaderOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <ArrowRight className={`w-4 h-4 ${ar ? '' : 'rotate-180'}`} />
                  <span>{ar ? 'رجوع' : 'Back'}</span>
                </button>
                <div className="min-w-0">
                  <p className="text-[10px] font-black uppercase tracking-wider" style={{ color: regionColor }}>
                    {activeIsAr ? 'قصة المنطقة الصوتية' : storyLang === 'de' ? 'Regionsgeschichte' : 'Region Audio Story'}
                  </p>
                  <h2 className="text-sm sm:text-base font-black truncate">{regionLabel}</h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Auto-scroll toggle */}
                <button
                  type="button"
                  onClick={() => setAutoScroll((v) => !v)}
                  aria-pressed={autoScroll}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors"
                  style={{
                    borderColor: autoScroll ? 'rgba(217,168,78,0.55)' : 'rgba(255,255,255,0.14)',
                    backgroundColor: autoScroll ? 'rgba(217,168,78,0.12)' : 'transparent',
                    color: autoScroll ? '#f3cf7a' : 'var(--text-secondary)',
                  }}
                >
                  <ScrollText className="w-3.5 h-3.5" />
                  <span>
                    {activeIsAr
                      ? autoScroll
                        ? 'تزامن تلقائي'
                        : 'تزامن يدوي'
                      : autoScroll
                      ? 'Auto-scroll'
                      : 'Scroll off'}
                  </span>
                </button>

                {/* Language Switcher: AR / EN / DE */}
                <div
                  className="inline-flex rounded-lg border p-0.5 text-xs font-bold"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}
                >
                  {(['ar', 'en', 'de'] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setStoryLang(code)}
                      className="px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                      style={{
                        backgroundColor: storyLang === code ? regionColor : 'transparent',
                        color: storyLang === code ? '#fff' : 'var(--text-secondary)',
                      }}
                    >
                      {code === 'ar' ? 'عربي' : code.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </header>

          {/* Story Content */}
          <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-40">
            {audioError && (
              <div
                className="mb-4 rounded-xl border px-4 py-3 text-xs font-bold"
                style={{
                  borderColor: 'rgba(239,68,68,0.4)',
                  backgroundColor: 'rgba(239,68,68,0.1)',
                  color: '#fca5a5',
                }}
              >
                {activeIsAr
                  ? 'تعذر تحميل الصوت حاليًا، يمكنك متابعة القراءة.'
                  : 'Audio could not be loaded right now; you can continue reading.'}
              </div>
            )}

            {segments ? (
              <div
                dir={activeIsAr ? 'rtl' : 'ltr'}
                className="max-w-none space-y-2 text-base sm:text-lg leading-9"
                style={{ color: 'var(--text-primary)' }}
              >
                {segments.map((seg, i) => {
                  const isActive = i === activeIndex;
                  return (
                    <p
                      key={`${seg.start}-${i}`}
                      ref={isActive ? activeSegRef : undefined}
                      onClick={() => jumpTo(seg.start)}
                      className="cursor-pointer rounded-lg px-2.5 py-1.5 transition-colors hover:bg-white/5"
                      style={{
                        backgroundColor: isActive ? `${regionColor}28` : 'transparent',
                        color: isActive ? '#ffffff' : 'var(--text-secondary)',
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
                  <p className="text-sm text-center py-10" style={{ color: 'var(--text-secondary)' }}>
                    {activeIsAr ? 'جاري تحميل القصة...' : 'Loading story...'}
                  </p>
                ) : (
                  fallbackParagraphs.map((paragraph, index) => (
                    <p
                      key={index}
                      className="text-base sm:text-lg leading-9 whitespace-pre-line"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {paragraph}
                    </p>
                  ))
                )}
              </div>
            )}
          </main>

          {/* Fixed Bottom Audio Bar (matches ChampionFullStory design) */}
          <footer
            className="fixed bottom-0 inset-x-0 z-[10000] border-t backdrop-blur-md"
            role="region"
            aria-label={activeIsAr ? `مشغل صوت قصة ${regionLabel}` : `${regionLabel} audio player`}
            style={{
              borderColor: 'rgba(217,168,78,0.38)',
              backgroundColor: 'rgba(9,13,22,0.95)',
              boxShadow: '0 -10px 30px rgba(0,0,0,0.55)',
            }}
          >
            <div dir="ltr" className="max-w-4xl mx-auto px-3.5 py-2.5 sm:px-6 sm:py-3 space-y-2">
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                <span
                  dir={activeIsAr ? 'rtl' : 'ltr'}
                  className="inline-flex items-center gap-1.5 truncate text-zinc-100"
                >
                  <Headphones className="w-3.5 h-3.5 shrink-0 text-[#d9a84e]" />
                  <span className="truncate">
                    {activeIsAr ? `قصة ${regionLabel}` : `${regionLabel} Story`}
                  </span>
                  <span
                    className="shrink-0 px-1.5 py-0.5 rounded text-[9.5px] font-black uppercase"
                    style={{
                      backgroundColor: 'rgba(217,168,78,0.16)',
                      color: '#f3cf7a',
                    }}
                  >
                    {activeIsAr ? 'AR' : storyLang === 'de' ? 'DE' : 'EN'}
                  </span>
                </span>
                <span className="shrink-0 tabular-nums text-[11px]" style={{ color: 'var(--text-secondary)' }}>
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
                className="w-full accent-[#d9a84e] cursor-pointer h-1.5"
                aria-label={activeIsAr ? 'تقديم أو تأخير الصوت' : 'Seek audio'}
              />

              <div className="grid grid-cols-3 items-center gap-2">
                <div />

                <div className="flex items-center justify-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => skipBy(-5)}
                    title={activeIsAr ? 'رجوع 5 ثواني' : 'Back 5s'}
                    aria-label="Back 5 seconds"
                    className="inline-flex items-center justify-center px-2 py-1 rounded-md text-[11px] font-extrabold text-zinc-300 hover:text-white hover:bg-white/10 cursor-pointer tabular-nums shrink-0"
                  >
                    -5s
                  </button>

                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    aria-label={
                      isPlaying
                        ? activeIsAr
                          ? 'إيقاف القصة الصوتية'
                          : 'Pause audio story'
                        : activeIsAr
                          ? 'تشغيل القصة الصوتية'
                          : 'Play audio story'
                    }
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-full shrink-0 flex items-center justify-center transition-transform active:scale-95 cursor-pointer shadow-lg"
                    style={{
                      backgroundColor: '#d9a84e',
                      color: '#090d16',
                    }}
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current ml-0.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => skipBy(5)}
                    title={activeIsAr ? 'تقديم 5 ثواني' : 'Forward 5s'}
                    aria-label="Forward 5 seconds"
                    className="inline-flex items-center justify-center px-2 py-1 rounded-md text-[11px] font-extrabold text-zinc-300 hover:text-white hover:bg-white/10 cursor-pointer tabular-nums shrink-0"
                  >
                    +5s
                  </button>
                </div>

                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={cycleRate}
                    dir="ltr"
                    title={activeIsAr ? 'تغيير سرعة التشغيل' : 'Playback speed'}
                    className="shrink-0 px-2.5 py-1 rounded-md border text-[11px] font-extrabold tabular-nums cursor-pointer transition-colors hover:bg-white/[0.08]"
                    style={{
                      borderColor: playbackRate === 1 ? 'rgba(255,255,255,0.16)' : 'rgba(217,168,78,0.55)',
                      color: playbackRate === 1 ? 'var(--text-secondary)' : '#f3cf7a',
                    }}
                  >
                    {playbackRate}x
                  </button>
                </div>
              </div>
            </div>
          </footer>
        </div>,
        document.body
      )}
    </>
  );
};
