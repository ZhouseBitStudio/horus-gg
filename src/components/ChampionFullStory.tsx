import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Pause, Play } from 'lucide-react';

/**
 * Full champion story + narration audio inside the lore dialog.
 * Story text lazy-loads per champion from /lore-stories/<Key>.<lang>.json
 * (generated from the clean spoken scripts; nothing bundled into main JS).
 * Audio base is configurable: set VITE_LORE_AUDIO_BASE to the R2 public base
 * (or a Worker route) at publish time; defaults to same-origin /lore-audio,
 * which is where the local preview serves sample files. Audio object keys are
 * uniform: <Key>/<Key>-arabic-full.mp3 and <Key>/<Key>-english-full.mp3.
 */
const AUDIO_BASE = (import.meta.env.VITE_LORE_AUDIO_BASE as string | undefined)?.replace(/\/$/, '') || '/lore-audio';

interface StoryAsset {
  key: string;
  lang: string;
  words: number;
  paragraphs: string[];
}

// Display-only cleanup, mirroring RuneterraLoreView: no duplicated
// parenthetical label and no broken empty founding year in the story text.
const cleanStoryText = (text: string): string =>
  text
    .replace(/([\u0600-\u06FF][\u0600-\u06FF ]*?)\s*\(\1\)/g, '$1')
    .replace(/في عام\s*~?\s*(بعد|قبل) التأسيس/g, '$1 التأسيس')
    .replace(/في عام\s*~[\d,]*,\s*(بعد|قبل) التأسيس/g, '$1 التأسيس')
    .replace(/فيغو/g, 'فييجو')
    .replace(/زاون/g, 'زون')
    .replace(/بيلج ووتر/g, 'بيلجواتر')
    .replace(/[ \t]{2,}/g, ' ');

const fmt = (s: number): string => {
  if (!Number.isFinite(s) || s < 0) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
};

export const ChampionFullStory: React.FC<{
  championId: string;
  championName: string;
  ar: boolean;
  accentColor: string;
  fallback: React.ReactNode;
}> = ({ championId, championName, ar, accentColor, fallback }) => {
  const lang = ar ? 'ar' : 'en';
  const [story, setStory] = useState<StoryAsset | null>(null);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioError, setAudioError] = useState(false);
  const [speed, setSpeed] = useState(1);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    setStory(null);
    setFailed(false);
    fetch(`/lore-stories/${encodeURIComponent(championId)}.${lang}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: StoryAsset) => {
        if (!cancelled) setStory(data);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [championId, lang]);

  // Reset the player whenever champion or language changes.
  useEffect(() => {
    setPlaying(false);
    setTime(0);
    setDuration(0);
    setAudioError(false);
  }, [championId, lang]);

  if (failed) return <>{fallback}</>;

  const audioSrc = `${AUDIO_BASE}/${encodeURIComponent(championId)}/${encodeURIComponent(championId)}-${ar ? 'arabic' : 'english'}-full.mp3`;

  const toggle = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) void el.play().catch(() => setAudioError(true));
    else el.pause();
  };

  return (
    <article
      className="rounded-2xl border p-4 sm:p-5 space-y-4 scroll-mb-32"
      style={{ borderColor: `${accentColor}66`, backgroundColor: 'var(--bg-muted)' }}
    >
      <h4 className="text-base font-black flex items-center gap-2">
        <BookOpen className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
        {ar ? `حكاية ${championName} كاملة` : `${championName}’s full story`}
      </h4>

      {/* Flat narration player: play/pause, seek, times. No decorative box. */}
      <div className="flex flex-wrap items-center gap-3 pb-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <button
          type="button"
          onClick={toggle}
          disabled={audioError}
          aria-label={playing ? (ar ? 'إيقاف الحكي' : 'Pause narration') : ar ? 'اسمع الحكاية' : 'Listen to the story'}
          className="w-12 h-12 shrink-0 rounded-full grid place-items-center cursor-pointer disabled:opacity-40"
          style={{ backgroundColor: 'var(--brand-gold)', color: '#0b0d12' }}
        >
          {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
        </button>
        <div className="flex-1 min-w-[180px] space-y-1">
          <div className="flex items-baseline justify-between gap-2 text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
            <span className="truncate">{ar ? `اسمع حكاية ${championName}` : `Listen to ${championName}’s story`}</span>
            <span dir="ltr" className="shrink-0 tabular-nums bidi-ltr">
              {fmt(time)} / {fmt(duration)}
            </span>
          </div>
          <input
            dir="ltr"
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(time, duration || 0)}
            disabled={!duration || audioError}
            aria-label={ar ? 'تقديم أو تأخير الحكي' : 'Seek narration'}
            onChange={(e) => {
              const el = audioRef.current;
              const v = Number(e.target.value);
              if (el) el.currentTime = v;
              setTime(v);
            }}
            className="w-full min-h-11 accent-[#cdae6e] cursor-pointer"
          />
          {audioError && (
            <p role="status" className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              {ar ? 'الصوت مش متاح دلوقتي، الحكاية مكتوبة تحت كاملة.' : 'Audio is unavailable right now; the full story is written below.'}
            </p>
          )}
        </div>
        <div className="flex shrink-0 gap-1" dir="ltr" aria-label={ar ? 'سرعة الحكي' : 'Narration speed'}>
          {[1, 1.25, 1.5].map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => {
                setSpeed(rate);
                if (audioRef.current) audioRef.current.playbackRate = rate;
              }}
              aria-pressed={speed === rate}
              className="min-h-11 min-w-11 px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer"
              style={
                speed === rate
                  ? { backgroundColor: 'var(--brand-gold)', color: '#0b0d12' }
                  : { color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }
              }
            >
              {rate}x
            </button>
          ))}
        </div>
        <audio
          ref={audioRef}
          src={audioSrc}
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            setDuration(e.currentTarget.duration);
            e.currentTarget.playbackRate = speed;
          }}
          onError={() => setAudioError(true)}
        />
      </div>

      {story ? (
        <div className="space-y-4" dir={ar ? 'rtl' : 'ltr'}>
          {story.paragraphs.map((paragraph, index) => (
            <p key={index} className="text-sm sm:text-[15px] leading-8" style={{ color: 'var(--text-primary)' }}>
              {cleanStoryText(paragraph)}
            </p>
          ))}
        </div>
      ) : (
        <p role="status" aria-live="polite" className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {ar ? 'جارٍ تحميل الحكاية…' : 'Loading the story…'}
        </p>
      )}
    </article>
  );
};
