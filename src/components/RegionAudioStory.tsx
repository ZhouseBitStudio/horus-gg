import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Headphones,
  Languages,
  Loader2,
  Pause,
  Play,
  ScrollText,
  Trash2,
  X,
} from 'lucide-react';
import type { Lang } from '../types';
import { buildSentenceTimings, scaleSegmentsToDuration } from './ChampionFullStory';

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

interface SavedVocabItem {
  id: string;
  word: string;
  translation: string;
  lang: 'en' | 'de';
  champion: string;
  createdAt: number;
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
const VOCAB_STORAGE_KEY = 'horus_saved_vocab_v1';
const TRANSLATE_CACHE_KEY = 'horus_translate_cache_v1';

const regionSyncCache = new Map<string, SyncSegment[] | null>();
const regionSyncInflight = new Map<string, Promise<SyncSegment[] | null>>();
function loadRegionSync(r2Slug: string, lang: string): Promise<SyncSegment[] | null> {
  const key = `${r2Slug}-${lang}`;
  if (regionSyncCache.has(key)) return Promise.resolve(regionSyncCache.get(key) ?? null);
  let pending = regionSyncInflight.get(key);
  if (!pending) {
    // Preloaded while the reader is still closed, so keep it low priority:
    // it must not compete with the region page's own text and hero image.
    pending = fetch(`${AUDIO_BASE}/${r2Slug}/${lang}.json`, { priority: 'low' } as RequestInit)
      .then((res) => (res.ok ? (res.json() as Promise<SyncPayload>) : null))
      .then((data) => {
        const list = Array.isArray(data?.segments)
          ? data.segments.filter((seg) => Number.isFinite(seg?.start) && Number.isFinite(seg?.end) && typeof seg?.text === 'string')
          : [];
        const segs = list.length > 0 ? list : null;
        regionSyncCache.set(key, segs);
        regionSyncInflight.delete(key);
        return segs;
      })
      .catch(() => { regionSyncCache.set(key, null); regionSyncInflight.delete(key); return null; });
    regionSyncInflight.set(key, pending);
  }
  return pending;
}

const translateCache = new Map<string, string>();
function loadTranslateCache() {
  try {
    const raw = localStorage.getItem(TRANSLATE_CACHE_KEY);
    if (!raw) return;
    const obj = JSON.parse(raw) as Record<string, string>;
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === 'string' && v) translateCache.set(k, v);
    }
  } catch {
    // ignore
  }
}
function persistTranslateCache() {
  try {
    const entries = Array.from(translateCache.entries()).slice(-300);
    localStorage.setItem(TRANSLATE_CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // ignore
  }
}
if (typeof window !== 'undefined') loadTranslateCache();

function loadSavedVocab(): SavedVocabItem[] {
  try {
    const raw = localStorage.getItem(VOCAB_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
function saveVocabList(list: SavedVocabItem[]) {
  try {
    localStorage.setItem(VOCAB_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

async function fetchTranslationToAr(text: string, sourceLang: 'en' | 'de'): Promise<string> {
  const clean = text.trim();
  if (!clean) return '';
  const key = `${sourceLang}:${clean.toLowerCase()}`;
  const cached = translateCache.get(key);
  if (cached) return cached;

  const res = await fetch(
    `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=${sourceLang}|ar`
  );
  if (!res.ok) throw new Error('translate_failed');
  const data = (await res.json()) as { responseData?: { translatedText?: string } };
  const translated = (data.responseData?.translatedText || '').trim();
  if (!translated) throw new Error('translate_empty');

  translateCache.set(key, translated);
  persistTranslateCache();
  return translated;
}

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
  const [storyLang, setStoryLang] = useState<'ar' | 'en' | 'de'>(lang === 'en' ? 'en' : 'ar');
  const [segments, setSegments] = useState<SyncSegment[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<(typeof PLAYBACK_RATES)[number]>(1);
  const [autoScroll, setAutoScroll] = useState(true);
  const [audioError, setAudioError] = useState(false);

  // Translation & Saved Words (shared localStorage with ChampionFullStory)
  const [vocabList, setVocabList] = useState<SavedVocabItem[]>(() =>
    typeof window !== 'undefined' ? loadSavedVocab() : []
  );
  const [vocabDrawerOpen, setVocabDrawerOpen] = useState(false);
  const [selectedWord, setSelectedWord] = useState<{
    word: string;
    translation: string;
    loading: boolean;
    error: boolean;
  } | null>(null);
  const [segTranslations, setSegTranslations] = useState<Record<number, string>>({});
  const [translatingSeg, setTranslatingSeg] = useState<number | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sentenceRefs = useRef<Record<string, HTMLElement | null>>({});
  const audioPreloadRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setStoryLang(lang === 'en' ? 'en' : 'ar');
  }, [lang]);

  useEffect(() => {
    setReaderOpen(false);
    setIsPlaying(false);
    setCurrentTime(0);
    setAudioError(false);
    setSelectedWord(null);
    setSegTranslations({});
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
    setSelectedWord(null);
    setSegTranslations({});

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    void loadRegionSync(r2Slug, storyLang).then((segs) => {
      if (cancelled) return;
      setSegments(segs);
      setLoading(false);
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

  useEffect(() => {
    if (!readerOpen) return;
    setVocabList(loadSavedVocab());
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [readerOpen]);

  const effectiveSegments = useMemo(
    () => (segments ? scaleSegmentsToDuration(segments, duration) : null),
    [segments, duration]
  );
  const sentenceTimings = useMemo(
    () => (effectiveSegments ? buildSentenceTimings(effectiveSegments.map((seg) => seg.text), effectiveSegments) : []),
    [effectiveSegments]
  );
  const timingsByPara = useMemo(() => {
    const map = new Map<number, typeof sentenceTimings>();
    for (const t of sentenceTimings) {
      const list = map.get(t.paraIdx) || [];
      list.push(t);
      map.set(t.paraIdx, list);
    }
    return map;
  }, [sentenceTimings]);
  const activeTiming = useMemo(() => {
    if (!sentenceTimings.length || currentTime <= 0) return null;
    const idx = sentenceTimings.findIndex((t, i) => {
      const nextStart = sentenceTimings[i + 1]?.start ?? Number.POSITIVE_INFINITY;
      return currentTime >= t.start - 0.15 && currentTime < Math.max(t.end, nextStart - 0.05);
    });
    return idx >= 0 ? sentenceTimings[idx] : null;
  }, [sentenceTimings, currentTime]);

  useEffect(() => {
    if (!readerOpen || !isPlaying || !autoScroll || !activeTiming) return;
    const node = sentenceRefs.current[`${activeTiming.paraIdx}-${activeTiming.sentIdx}`];
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.top >= 72 && rect.bottom <= window.innerHeight - 176) return;
    node.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [readerOpen, isPlaying, autoScroll, activeTiming]);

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
    if (audioRef.current) audioRef.current.currentTime = next;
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
    const target = duration > 0 ? Math.min(duration, Math.max(0, sec)) : Math.max(0, sec);
    el.currentTime = target;
    setCurrentTime(target);
    if (el.paused) {
      el.playbackRate = playbackRate;
      el.play().catch(() => setAudioError(true));
    }
  };

  const cycleRate = () => {
    const idx = PLAYBACK_RATES.indexOf(playbackRate);
    setPlaybackRate(PLAYBACK_RATES[(idx + 1) % PLAYBACK_RATES.length]);
  };

  const handleWordClick = async (rawWord: string, e: React.MouseEvent) => {
    if (storyLang === 'ar') return;
    e.stopPropagation();
    const cleaned = rawWord.replace(/[.,!?;:"'()[\]{}«»„“—–-]+/g, '').trim();
    if (!cleaned || cleaned.length < 2) return;
    setSelectedWord({ word: cleaned, translation: '', loading: true, error: false });
    try {
      const tr = await fetchTranslationToAr(cleaned, storyLang);
      setSelectedWord({ word: cleaned, translation: tr, loading: false, error: false });
    } catch {
      setSelectedWord({ word: cleaned, translation: '', loading: false, error: true });
    }
  };

  const handleTranslateSegment = async (idx: number, text: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (storyLang === 'ar') return;
    if (segTranslations[idx]) {
      setSegTranslations((prev) => {
        const next = { ...prev };
        delete next[idx];
        return next;
      });
      return;
    }
    setTranslatingSeg(idx);
    try {
      const tr = await fetchTranslationToAr(text, storyLang);
      setSegTranslations((prev) => ({ ...prev, [idx]: tr }));
    } catch {
      setSegTranslations((prev) => ({ ...prev, [idx]: 'تعذرت الترجمة حالياً' }));
    } finally {
      setTranslatingSeg(null);
    }
  };

  const handleSaveWord = (word: string, translation: string) => {
    if (storyLang === 'ar' || !word || !translation) return;
    const exists = vocabList.some(
      (item) => item.word.toLowerCase() === word.toLowerCase() && item.lang === storyLang
    );
    if (exists) return;
    const next: SavedVocabItem[] = [
      {
        id: `${storyLang}-${word.toLowerCase()}-${Date.now()}`,
        word,
        translation,
        lang: storyLang,
        champion: regionLabel,
        createdAt: Date.now(),
      },
      ...vocabList,
    ];
    setVocabList(next);
    saveVocabList(next);
  };

  const handleRemoveVocab = (id: string) => {
    const next = vocabList.filter((item) => item.id !== id);
    setVocabList(next);
    saveVocabList(next);
  };

  const isWordSaved = (word: string) =>
    vocabList.some((item) => item.word.toLowerCase() === word.toLowerCase() && item.lang === storyLang);

  const audioSrc = r2Slug ? `${AUDIO_BASE}/${r2Slug}/${storyLang}.mp3` : '';
  const preloadAudioMetadata = () => {
    if (audioPreloadRef.current || !audioSrc) return;
    const a = new Audio();
    a.preload = 'metadata';
    a.src = audioSrc;
    audioPreloadRef.current = a;
  };
  const activeIsAr = storyLang === 'ar';

  return (
    <>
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
              onMouseEnter={preloadAudioMetadata}
              onFocus={preloadAudioMetadata}
              onTouchStart={preloadAudioMetadata}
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

      {readerOpen &&
        r2Slug &&
        createPortal(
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
              style={{ backgroundColor: 'rgba(11,15,20,0.92)', borderColor: 'rgba(255,255,255,0.1)' }}
            >
              <div className="max-w-4xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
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
                      borderColor: 'rgba(255,255,255,0.16)',
                      backgroundColor: 'rgba(255,255,255,0.05)',
                      color: '#f1f5f9',
                    }}
                  >
                    <ArrowRight className={`w-4 h-4 ${ar ? '' : 'rotate-180'}`} />
                    <span>{ar ? 'رجوع' : 'Back'}</span>
                  </button>
                  <div className="min-w-0">
                    <p className="text-[10px] font-black uppercase tracking-wider" style={{ color: '#d9a84e' }}>
                      {activeIsAr ? 'قصة المنطقة الصوتية' : storyLang === 'de' ? 'Regionsgeschichte' : 'Region Audio Story'}
                    </p>
                    <h2 className="text-sm sm:text-base font-black truncate">{regionLabel}</h2>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Saved Words Button */}
                  <button
                    type="button"
                    onClick={() => setVocabDrawerOpen((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors"
                    style={{
                      borderColor: vocabDrawerOpen ? 'rgba(217,168,78,0.55)' : 'rgba(255,255,255,0.14)',
                      backgroundColor: vocabDrawerOpen ? 'rgba(217,168,78,0.12)' : 'transparent',
                      color: vocabDrawerOpen ? '#f3cf7a' : '#cbd5e1',
                    }}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{ar ? 'كلماتي' : 'Saved'} ({vocabList.length})</span>
                  </button>

                  {/* Auto-scroll toggle */}
                  <button
                    type="button"
                    onClick={() => setAutoScroll((v) => !v)}
                    aria-pressed={autoScroll}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors"
                    style={{
                      borderColor: autoScroll ? 'rgba(217,168,78,0.55)' : 'rgba(255,255,255,0.14)',
                      backgroundColor: autoScroll ? 'rgba(217,168,78,0.12)' : 'transparent',
                      color: autoScroll ? '#f3cf7a' : '#cbd5e1',
                    }}
                  >
                    <ScrollText className="w-3.5 h-3.5" />
                    <span>
                      {activeIsAr ? (autoScroll ? 'تزامن تلقائي' : 'تزامن يدوي') : autoScroll ? 'Auto-scroll' : 'Scroll off'}
                    </span>
                  </button>

                  {/* Language Switcher */}
                  <div
                    className="inline-flex rounded-lg border p-0.5 text-xs font-bold"
                    style={{ borderColor: 'rgba(255,255,255,0.14)', backgroundColor: 'rgba(255,255,255,0.04)' }}
                  >
                    {(['ar', 'en', 'de'] as const).map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setStoryLang(code)}
                        className="px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                        style={{
                          backgroundColor: storyLang === code ? '#d9a84e' : 'transparent',
                          color: storyLang === code ? '#090d16' : '#cbd5e1',
                        }}
                      >
                        {code === 'ar' ? 'عربي' : code.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </header>

            {/* Saved Words Drawer */}
            {vocabDrawerOpen && (
              <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4">
                <div
                  className="rounded-xl border p-4 space-y-3"
                  style={{ borderColor: 'rgba(217,168,78,0.35)', backgroundColor: 'rgba(15,23,42,0.9)' }}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black flex items-center gap-2 text-[#f3cf7a]">
                      <Bookmark className="w-4 h-4" />
                      {ar ? `الكلمات المحفوظة (${vocabList.length})` : `Saved Words (${vocabList.length})`}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setVocabDrawerOpen(false)}
                      className="p-1 rounded-md hover:bg-white/10 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  {vocabList.length === 0 ? (
                    <p className="text-xs text-zinc-400">
                      {ar
                        ? 'مفيش كلمات محفوظة لسه. حوّل القصة لـ EN أو DE ودوس على أي كلمة عشان تترجمها وتحفظها!'
                        : 'No saved words yet. Switch to EN or DE and click any word to translate & save it!'}
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                      {vocabList.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs"
                          style={{ borderColor: 'rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.03)' }}
                        >
                          <div className="min-w-0">
                            <span className="font-extrabold text-white">{item.word}</span>
                            <span className="mx-1.5 text-zinc-500">—</span>
                            <span className="text-[#f3cf7a]">{item.translation}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveVocab(item.id)}
                            className="p-1 rounded hover:bg-red-500/20 text-zinc-400 hover:text-red-300 cursor-pointer shrink-0"
                            aria-label="Remove word"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Selected Word Translation Bar */}
            {selectedWord && !activeIsAr && (
              <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4">
                <div
                  className="rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                  style={{ borderColor: 'rgba(217,168,78,0.45)', backgroundColor: 'rgba(217,168,78,0.08)' }}
                >
                  <div className="flex items-center gap-2 text-sm min-w-0">
                    <Languages className="w-4 h-4 text-[#d9a84e] shrink-0" />
                    <span className="font-black text-white">{selectedWord.word}</span>
                    <span className="text-zinc-400">→</span>
                    {selectedWord.loading ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#d9a84e]" />
                    ) : selectedWord.error ? (
                      <span className="text-xs text-red-300">تعذرت الترجمة</span>
                    ) : (
                      <span className="font-bold text-[#f3cf7a]" dir="rtl">
                        {selectedWord.translation}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {!selectedWord.loading && !selectedWord.error && selectedWord.translation && (
                      <button
                        type="button"
                        onClick={() => handleSaveWord(selectedWord.word, selectedWord.translation)}
                        disabled={isWordSaved(selectedWord.word)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-extrabold cursor-pointer disabled:opacity-60"
                        style={{ backgroundColor: '#d9a84e', color: '#090d16' }}
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                        {isWordSaved(selectedWord.word) ? 'محفوظة ✓' : 'احفظ الكلمة'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedWord(null)}
                      className="p-1 rounded hover:bg-white/10 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Story Body */}
            <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-44">
              {!activeIsAr && (
                <p className="mb-4 text-xs text-zinc-400">
                  {ar
                    ? '💡 دوس على أي كلمة عشان تترجمها للعربي وتحفظها في "كلماتي"، أو دوس أيقونة الترجمة جنب السطر لترجمة الجملة كاملة.'
                    : 'Click any word to translate & save to Saved Words, or click the translate icon to translate the full sentence.'}
                </p>
              )}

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

              {effectiveSegments ? (
                <div
                  dir={activeIsAr ? 'rtl' : 'ltr'}
                  className="max-w-none text-base sm:text-lg leading-[2.1] text-justify"
                >
                  {effectiveSegments.map((seg, i) => (
                    <React.Fragment key={`${seg.start}-${i}`}>
                      {(timingsByPara.get(i) || []).map((t) => {
                          const isActive =
                            !!activeTiming && activeTiming.paraIdx === t.paraIdx && activeTiming.sentIdx === t.sentIdx;
                          return (
                            <span
                              key={`${t.paraIdx}-${t.sentIdx}`}
                              ref={(el) => { sentenceRefs.current[`${t.paraIdx}-${t.sentIdx}`] = el; }}
                              onClick={() => jumpTo(t.start)}
                              className="cursor-pointer rounded px-1 py-0.5 transition-colors hover:bg-white/10"
                              style={{
                                backgroundColor: isActive ? 'rgba(217,168,78,0.24)' : 'transparent',
                                boxShadow: isActive ? '0 0 0 2px rgba(217,168,78,0.24)' : undefined,
                                color: isActive ? '#ffffff' : activeTiming ? 'rgba(214,221,230,0.72)' : '#d6dde6',
                                fontWeight: isActive ? 700 : 400,
                                scrollMarginTop: '96px',
                                scrollMarginBottom: '192px',
                              }}
                            >
                              {activeIsAr
                                ? t.text
                                : t.text.split(/(\s+)/).map((tok, ti) =>
                                    /^\s+$/.test(tok) ? (
                                      tok
                                    ) : (
                                      <span
                                        key={ti}
                                        onClick={(e) => handleWordClick(tok, e)}
                                        className="rounded px-0.5 hover:bg-[#d9a84e]/25 hover:text-[#f3cf7a] transition-colors"
                                      >
                                        {tok}
                                      </span>
                                    )
                                  )}{' '}
                            </span>
                          );
                        })}
                      {!activeIsAr && (
                        <button
                          type="button"
                          onClick={(e) => handleTranslateSegment(i, seg.text, e)}
                          title="ترجم الجملة"
                          className="inline-flex align-middle ms-1 p-0.5 rounded opacity-60 hover:opacity-100 hover:bg-white/10 text-[#d9a84e] cursor-pointer"
                        >
                          {translatingSeg === i ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Languages className="w-3 h-3" />
                          )}
                        </button>
                      )}{' '}
                      {segTranslations[i] && (
                        <span
                          dir="rtl"
                          className="inline-block mx-1 px-2 py-0.5 rounded text-sm font-medium text-[#f3cf7a] bg-white/[0.06]"
                        >
                          ({segTranslations[i]})
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              ) : (
                <div className="max-w-none space-y-4">
                  {loading ? (
                    <p className="text-sm text-center py-10 text-zinc-400">
                      {activeIsAr ? 'جاري تحميل القصة...' : 'Loading story...'}
                    </p>
                  ) : (
                    fallbackParagraphs.map((paragraph, index) => (
                      <p key={index} className="text-base sm:text-lg leading-9 whitespace-pre-line text-zinc-200">
                        {paragraph}
                      </p>
                    ))
                  )}
                </div>
              )}
            </main>

            {/* Fixed Bottom Audio Bar (Play Centered, -5s/+5s, Speed) */}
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
              <div dir="ltr" className="max-w-4xl mx-auto px-3.5 py-2.5 sm:px-6 sm:py-3 space-y-2" style={{ paddingBottom: 'max(0.625rem, env(safe-area-inset-bottom))' }}>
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
                      style={{ backgroundColor: 'rgba(217,168,78,0.16)', color: '#f3cf7a' }}
                    >
                      {activeIsAr ? 'AR' : storyLang === 'de' ? 'DE' : 'EN'}
                    </span>
                  </span>
                  <span className="shrink-0 tabular-nums text-[11px] text-zinc-400">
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
                      style={{ backgroundColor: '#d9a84e', color: '#090d16' }}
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
                        color: playbackRate === 1 ? '#cbd5e1' : '#f3cf7a',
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
