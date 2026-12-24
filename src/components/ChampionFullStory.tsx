import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  Headphones,
  Languages,
  Loader2,
  Pause,
  Play,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import type { Lang } from '../types';

export interface FullLoreStoryPayload {
  key: string;
  regionAr: string;
  regionEn: string;
  ar: string[];
  en: string[];
  arWords: number;
  enWords: number;
}

interface SavedVocabItem {
  word: string;
  meaning: string;
  champ?: string;
  sourceLang?: 'en' | 'de';
  savedAt: number;
}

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

const VOCAB_STORAGE_KEY = 'horus_saved_vocab_v1';
const storyCache = new Map<string, FullLoreStoryPayload | null>();
const syncCache = new Map<string, SyncSegment[] | null>();
const translateCache = new Map<string, string>();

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
    // ignore storage quota errors
  }
}

function speakWord(word: string, sourceLang: 'en' | 'de' = 'en') {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(word);
    utter.lang = sourceLang === 'de' ? 'de-DE' : 'en-US';
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  } catch {
    // ignore
  }
}

const TRANSLATE_CACHE_KEY = 'horus_translate_cache_v1';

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

async function fetchTranslation(
  text: string,
  mode: 'word' | 'sentence',
  sourceLang: 'en' | 'de' = 'en'
): Promise<string> {
  const key = `${sourceLang}:${mode}:${text.toLowerCase()}`;
  const cached = translateCache.get(key);
  if (cached) return cached;

  // Browser-direct MyMemory (ZERO Gemini quota, accurate Arabic dictionary matches)
  const mmRes = await fetch(
    `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|ar`
  );
  if (!mmRes.ok) throw new Error('translate_failed');
  const mm = (await mmRes.json()) as {
    responseData?: { translatedText?: string };
    matches?: Array<{ translation?: string; quality?: number | string }>;
  };

  let translation = '';
  if (mode === 'word' && Array.isArray(mm.matches) && mm.matches.length > 0) {
    const ranked = [...mm.matches]
      .filter((m) => m.translation && !m.translation.toUpperCase().includes('MYMEMORY WARNING'))
      .sort((a, b) => Number(b.quality || 0) - Number(a.quality || 0));
    if (ranked[0]?.translation) translation = ranked[0].translation.trim();
  }
  if (!translation) {
    const primary = (mm.responseData?.translatedText || '').trim();
    if (primary && !primary.toUpperCase().includes('MYMEMORY WARNING')) {
      translation = primary;
    }
  }
  if (!translation) throw new Error('translate_empty');

  translateCache.set(key, translation);
  persistTranslateCache();
  return translation;
}

function splitSentences(text: string): string[] {
  // Manual scan so abbreviations (H.I.V.E.) and decimals never eat text:
  // a boundary needs sentence punctuation, then space/end, then a capital,
  // Arabic letter, quote or digit starting the next sentence.
  const out: string[] = [];
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    if (!'.!?؟…'.includes(text[i])) continue;
    let j = i + 1;
    while (j < text.length && '.!?؟…"\'”»)]'.includes(text[j])) j += 1;
    if (j < text.length && !/\s/.test(text[j])) continue;
    let k = j;
    while (k < text.length && /\s/.test(text[k])) k += 1;
    if (k < text.length && !/[A-ZÀ-ÖØ-Þ\u0600-\u06FF"“«(\d]/.test(text[k])) continue;
    const sentence = text.slice(start, j).trim();
    if (sentence) out.push(sentence);
    start = k;
    i = k - 1;
  }
  const tail = text.slice(start).trim();
  if (tail) out.push(tail);
  return out.length ? out : [text];
}

/** Matching-only normalization (never changes displayed text). */
function normalizeForMatch(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[إأآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function tokenOverlap(a: string[], b: string[]): number {
  if (!a.length || !b.length) return 0;
  const counts = new Map<string, number>();
  for (const t of b) counts.set(t, (counts.get(t) || 0) + 1);
  let hit = 0;
  for (const t of a) {
    const c = counts.get(t) || 0;
    if (c > 0) { hit += 1; counts.set(t, c - 1); }
  }
  return hit / Math.max(a.length, b.length);
}

export interface SentenceTiming {
  paraIdx: number;
  sentIdx: number;
  text: string;
  start: number;
  end: number;
}

/**
 * Map timing segments onto the DISPLAYED story paragraphs (never the other
 * way round): segment text is only a timing source, so a reworded segment
 * (49 Arabic champions on R2) can never replace the story text on screen.
 * Segments are paragraph-sized (1:1 for 518/519 files); when counts differ
 * we match sequentially by token overlap, then by proportional position.
 * Each segment's time is subdivided across its paragraph's sentences by
 * sentence length so the highlight keeps moving inside long paragraphs.
 */
export function buildSentenceTimings(paragraphs: string[], segments: SyncSegment[]): SentenceTiming[] {
  if (!paragraphs.length || !segments.length) return [];
  const paraTokens = paragraphs.map(normalizeForMatch);
  const segPara: number[] = [];
  if (segments.length === paragraphs.length) {
    segments.forEach((_, i) => segPara.push(i));
  } else {
    const totalChars = paragraphs.reduce((n, p) => n + p.length, 0) || 1;
    const cum: number[] = [];
    let acc = 0;
    for (const p of paragraphs) { acc += p.length / totalChars; cum.push(acc); }
    let cursor = 0;
    segments.forEach((seg, i) => {
      const segTokens = normalizeForMatch(seg.text);
      let best = -1;
      let bestScore = 0;
      for (let p = cursor; p < Math.min(paragraphs.length, cursor + 4); p += 1) {
        const score = tokenOverlap(segTokens, paraTokens[p]);
        if (score > bestScore) { bestScore = score; best = p; }
      }
      if (best < 0 || bestScore < 0.35) {
        const frac = (i + 0.5) / segments.length;
        best = cum.findIndex((c) => frac <= c);
        if (best < 0) best = paragraphs.length - 1;
        best = Math.max(cursor, best);
      }
      segPara.push(best);
      cursor = best;
    });
  }
  // Group segments per paragraph; a paragraph may own several segments.
  const byPara = new Map<number, SyncSegment[]>();
  segments.forEach((seg, i) => {
    const list = byPara.get(segPara[i]) || [];
    list.push(seg);
    byPara.set(segPara[i], list);
  });
  const out: SentenceTiming[] = [];
  paragraphs.forEach((paragraph, paraIdx) => {
    const segs = byPara.get(paraIdx);
    if (!segs || !segs.length) return;
    const sentences = splitSentences(paragraph);
    if (!sentences.length) return;
    const spanStart = segs[0].start;
    const spanEnd = Math.max(spanStart, segs[segs.length - 1].end);
    const weights = sentences.map((t) => Math.max(1, normalizeForMatch(t).join(' ').length));
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let t = spanStart;
    sentences.forEach((text, sentIdx) => {
      const dur = ((spanEnd - spanStart) * weights[sentIdx]) / totalWeight;
      out.push({ paraIdx, sentIdx, text, start: t, end: sentIdx === sentences.length - 1 ? spanEnd : t + dur });
      t += dur;
    });
  });
  return out.sort((a, b) => a.start - b.start);
}

/** Sanitize + rescale segment times onto the real audio duration.
 *  Ahri/Darius/Lux/Jinx (ar) R2 timings run 27-106s past their audio and the
 *  /lore-sync fallback is off in 372/519 files; linear scaling by
 *  duration/end keeps the highlight in step until those timings are
 *  regenerated outside the code. */
export function scaleSegmentsToDuration(segments: SyncSegment[], duration: number): SyncSegment[] {
  const clean = segments
    .filter((s) => Number.isFinite(s.start) && Number.isFinite(s.end) && typeof s.text === 'string')
    .map((s) => ({ start: Math.max(0, s.start), end: Math.max(Math.max(0, s.start), s.end), text: s.text }))
    .sort((a, b) => a.start - b.start);
  if (!clean.length || !Number.isFinite(duration) || duration <= 0) return clean;
  const end = clean[clean.length - 1].end;
  if (end <= 0 || Math.abs(end - duration) <= Math.max(3, duration * 0.015)) return clean;
  const k = duration / end;
  return clean.map((s) => ({ start: s.start * k, end: Math.min(duration, s.end * k), text: s.text }));
}

const storyInflight = new Map<string, Promise<FullLoreStoryPayload | null>>();
const syncInflight = new Map<string, Promise<SyncSegment[] | null>>();

function loadStory(slug: string): Promise<FullLoreStoryPayload | null> {
  if (storyCache.has(slug)) return Promise.resolve(storyCache.get(slug) ?? null);
  let pending = storyInflight.get(slug);
  if (!pending) {
    pending = fetch(`/lore-stories/${slug}.json`, { priority: 'high' } as RequestInit)
      .then((res) => (res.ok ? (res.json() as Promise<FullLoreStoryPayload>) : null))
      .catch(() => null)
      .then((data) => { storyCache.set(slug, data); storyInflight.delete(slug); return data; });
    storyInflight.set(slug, pending);
  }
  return pending;
}

async function fetchSegments(url: string): Promise<SyncSegment[] | null> {
  try {
    const res = await fetch(url, { priority: 'high' } as RequestInit);
    if (!res.ok) return null;
    const data = (await res.json()) as SyncPayload;
    const segs = Array.isArray(data?.segments)
      ? data.segments.filter((s) => Number.isFinite(s?.start) && Number.isFinite(s?.end) && typeof s?.text === 'string')
      : [];
    return segs.length > 0 ? segs : null;
  } catch {
    return null;
  }
}

/** R2 timings first (live behaviour), /lore-sync only as fallback. */
function loadSync(slug: string, lang: string): Promise<SyncSegment[] | null> {
  const cacheKey = `${slug}-${lang}`;
  if (syncCache.has(cacheKey)) return Promise.resolve(syncCache.get(cacheKey) ?? null);
  let pending = syncInflight.get(cacheKey);
  if (!pending) {
    pending = (async () => {
      const r2 = await fetchSegments(`https://audio.sobekgg.com/${slug}/${lang}.json`);
      const segs = r2 ?? (await fetchSegments(`/lore-sync/${cacheKey}.json`));
      syncCache.set(cacheKey, segs);
      syncInflight.delete(cacheKey);
      return segs;
    })();
    syncInflight.set(cacheKey, pending);
  }
  return pending;
}

let r2Preconnected = false;
function preconnectR2() {
  if (r2Preconnected || typeof document === 'undefined') return;
  r2Preconnected = true;
  const link = document.createElement('link');
  link.rel = 'preconnect';
  link.href = 'https://audio.sobekgg.com';
  link.crossOrigin = 'anonymous';
  document.head.appendChild(link);
}

function formatAudioTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
}

const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 2] as const;

interface ChampionFullStoryProps {
  championKey: string;
  championName: string;
  accentColor: string;
  lang: Lang;
  defaultExpanded?: boolean;
  fallback?: React.ReactNode;
}

/**
 * Calm, site-unified story reader with:
 * - Fixed-bottom streaming R2 audio player (/api/lore-audio/<slug>/<ar|en>)
 * - Zero-AI English study mode: click any word → Arabic meaning + 🔊 + Save to "كلماتي"
 * - Click sentence translate icon → inline Arabic translation right below it
 */
export const ChampionFullStory: React.FC<ChampionFullStoryProps> = ({
  championKey,
  championName,
  accentColor,
  lang,
  defaultExpanded = false,
  fallback,
}) => {
  const slug = (championKey || '').replace(/[^a-zA-Z0-9_-]/g, '').toLowerCase();
  const [story, setStory] = useState<FullLoreStoryPayload | null | undefined>(() =>
    storyCache.has(slug) ? storyCache.get(slug) : undefined
  );
  const [storyLang, setStoryLang] = useState<'ar' | 'en' | 'de'>(lang === 'en' ? 'en' : 'ar');
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [expanded, setExpanded] = useState(defaultExpanded);

  // R2 Audio player state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const seekBarRef = useRef<HTMLDivElement | null>(null);
  const isSeekingRef = useRef(false);
  const segmentRefs = useRef<Record<string, HTMLElement | null>>({});
  const latestTimeRef = useRef(0);
  const latestDurationRef = useRef(0);
  const lastSavedAtRef = useRef(0);
  const pendingRestoreTimeRef = useRef<number | null>(null);
  const [audioAvailable, setAudioAvailable] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isDraggingSeek, setIsDraggingSeek] = useState(false);
  const [dragSeekTime, setDragSeekTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<(typeof PLAYBACK_RATES)[number]>(1);
  const [syncSegments, setSyncSegments] = useState<SyncSegment[] | null>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  // Zero-AI interactive translation & vocabulary study state
  const [savedVocab, setSavedVocab] = useState<SavedVocabItem[]>(() =>
    typeof window !== 'undefined' ? loadSavedVocab() : []
  );
  const [showVocab, setShowVocab] = useState(false);
  const [activeWord, setActiveWord] = useState<{
    word: string;
    meaning: string;
    sourceLang: 'en' | 'de';
    loading: boolean;
    error: boolean;
  } | null>(null);
  const [sentenceTrans, setSentenceTrans] = useState<
    Record<string, { text?: string; loading?: boolean; error?: boolean; open: boolean }>
  >({});

  const audioSrc = slug ? `https://audio.sobekgg.com/${slug}/${storyLang}.mp3` : '';

  useEffect(() => {
    setStoryLang(lang === 'en' ? 'en' : 'ar');
  }, [lang, slug]);

  // Timings (R2 first, /lore-sync fallback) start in parallel with the story
  // text and audio metadata below; none of them waits for the others.
  useEffect(() => {
    if (!slug) { setSyncSegments(null); return; }
    preconnectR2();
    let cancelled = false;
    void loadSync(slug, storyLang).then((segs) => { if (!cancelled) setSyncSegments(segs); });
    return () => { cancelled = true; };
  }, [slug, storyLang]);

  // Helper keys for persisting exact playback position across navigation/reloads
  const getAudioPosKey = (s: string | null, l: string) =>
    s ? `sobek_lore_audio_pos:${s}:${l}` : '';

  const persistAudioPos = (key: string, time: number, dur: number) => {
    if (!key || typeof window === 'undefined') return;
    try {
      if (Number.isFinite(dur) && dur > 0 && time >= dur - 5) {
        localStorage.removeItem(key);
      } else if (Number.isFinite(time) && time > 3) {
        localStorage.setItem(key, String(Math.floor(time)));
      } else {
        localStorage.removeItem(key);
      }
    } catch {
      // ignore storage errors
    }
  };

  // Restore saved playback position when champion/language changes, and
  // always pause + persist exact progress when leaving the story page.
  useEffect(() => {
    const posKey = getAudioPosKey(slug, storyLang);
    let saved = 0;
    if (posKey && typeof window !== 'undefined') {
      try {
        const raw = Number(localStorage.getItem(posKey) || 0);
        if (Number.isFinite(raw) && raw > 3) saved = raw;
      } catch {
        // ignore storage errors
      }
    }
    pendingRestoreTimeRef.current = saved > 0 ? saved : null;
    latestTimeRef.current = saved;
    latestDurationRef.current = 0;
    lastSavedAtRef.current = 0;

    setAudioAvailable(true);
    setIsPlaying(false);
    setIsBuffering(false);
    setIsDraggingSeek(false);
    setDragSeekTime(0);
    setCurrentTime(saved);
    setDuration(0);
    const el = audioRef.current;
    if (el) {
      el.pause();
      try {
        el.currentTime = saved;
      } catch {
        // metadata not loaded yet; restored in onLoadedMetadata
      }
      el.playbackRate = playbackRate;
    }

    const saveOnExit = () => {
      const node = audioRef.current;
      const t = node && Number.isFinite(node.currentTime) && node.currentTime > 0 ? node.currentTime : latestTimeRef.current;
      const d = node && Number.isFinite(node.duration) && node.duration > 0 ? node.duration : latestDurationRef.current;
      persistAudioPos(posKey, t, d);
    };
    window.addEventListener('beforeunload', saveOnExit);

    return () => {
      window.removeEventListener('beforeunload', saveOnExit);
      const node = audioRef.current;
      const t = node && Number.isFinite(node.currentTime) && node.currentTime > 0 ? node.currentTime : latestTimeRef.current;
      const d = node && Number.isFinite(node.duration) && node.duration > 0 ? node.duration : latestDurationRef.current;
      persistAudioPos(posKey, t, d);
      if (node) {
        try {
          node.pause();
        } catch {
          // ignore
        }
      }
    };
  }, [slug, storyLang]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  useEffect(() => {
    setExpanded(defaultExpanded);
    setActiveWord(null);
    setSentenceTrans({});
    if (!slug) {
      setStory(null);
      return;
    }
    let cancelled = false;
    if (!storyCache.has(slug)) setStory(undefined);
    void loadStory(slug).then((data) => { if (!cancelled) setStory(data); });
    return () => { cancelled = true; };
  }, [slug, defaultExpanded]);

  const handleTogglePlay = async () => {
    const el = audioRef.current;
    if (!el || !audioAvailable) return;
    if (el.paused) {
      try {
        await el.play();
      } catch {
        setIsPlaying(false);
      }
    } else {
      el.pause();
    }
  };

  const timeFromClientX = (clientX: number): number | null => {
    const bar = seekBarRef.current;
    if (!bar || !Number.isFinite(duration) || duration <= 0) return null;
    const rect = bar.getBoundingClientRect();
    if (rect.width <= 0) return null;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return ratio * duration;
  };

  const commitSeek = (next: number) => {
    const el = audioRef.current;
    const clamped = duration > 0 ? Math.max(0, Math.min(duration, next)) : Math.max(0, next);
    if (el && Number.isFinite(clamped)) {
      try {
        el.currentTime = clamped;
      } catch {
        // ignore if audio not yet seekable
      }
      setCurrentTime(clamped);
    }
    isSeekingRef.current = false;
    setIsDraggingSeek(false);
  };

  const handleSeekPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (duration <= 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const next = timeFromClientX(e.clientX);
    if (next === null) return;
    isSeekingRef.current = true;
    setIsDraggingSeek(true);
    setDragSeekTime(next);
  };

  const handleSeekPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isSeekingRef.current) return;
    const next = timeFromClientX(e.clientX);
    if (next === null) return;
    setDragSeekTime(next);
  };

  const handleSeekPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isSeekingRef.current) return;
    const next = timeFromClientX(e.clientX);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    commitSeek(next !== null ? next : dragSeekTime);
  };

  const handleSeekPointerCancel = () => {
    if (!isSeekingRef.current) return;
    isSeekingRef.current = false;
    setIsDraggingSeek(false);
  };

  const handleSeekKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleSkip(5);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleSkip(-5);
    }
  };

  const handleSkip = (deltaSec: number) => {
    const el = audioRef.current;
    if (!el || !audioAvailable) return;
    const base = isDraggingSeek ? dragSeekTime : el.currentTime || 0;
    const next = Math.max(0, duration > 0 ? Math.min(duration, base + deltaSec) : base + deltaSec);
    el.currentTime = next;
    setCurrentTime(next);
  };

  const handleCycleSpeed = () => {
    const idx = PLAYBACK_RATES.indexOf(playbackRate);
    const next = PLAYBACK_RATES[(idx + 1) % PLAYBACK_RATES.length];
    setPlaybackRate(next);
  };

  const activeStudyLang: 'en' | 'de' = storyLang === 'de' ? 'de' : 'en';

  const handleWordClick = async (rawToken: string) => {
    const clean = rawToken.replace(/^[^\p{L}'-]+|[^\p{L}'-]+$/gu, '');
    if (!clean || clean.length < 2) return;
    const srcLang = activeStudyLang;
    setActiveWord({ word: clean, meaning: '', sourceLang: srcLang, loading: true, error: false });
    try {
      const meaning = await fetchTranslation(clean, 'word', srcLang);
      setActiveWord((cur) =>
        cur && cur.word === clean ? { word: clean, meaning, sourceLang: srcLang, loading: false, error: false } : cur
      );
    } catch {
      setActiveWord((cur) =>
        cur && cur.word === clean ? { word: clean, meaning: '', sourceLang: srcLang, loading: false, error: true } : cur
      );
    }
  };

  const handleToggleSentence = async (sKey: string, sentence: string) => {
    const existing = sentenceTrans[sKey];
    if (existing?.open) {
      setSentenceTrans((prev) => ({ ...prev, [sKey]: { ...existing, open: false } }));
      return;
    }
    if (existing?.text) {
      setSentenceTrans((prev) => ({ ...prev, [sKey]: { ...existing, open: true } }));
      return;
    }
    const srcLang = activeStudyLang;
    setSentenceTrans((prev) => ({ ...prev, [sKey]: { loading: true, open: true } }));
    try {
      const text = await fetchTranslation(sentence, 'sentence', srcLang);
      setSentenceTrans((prev) => ({ ...prev, [sKey]: { text, loading: false, open: true } }));
    } catch {
      setSentenceTrans((prev) => ({ ...prev, [sKey]: { error: true, loading: false, open: true } }));
    }
  };

  const isWordSaved = (w: string) =>
    savedVocab.some((item) => item.word.toLowerCase() === w.toLowerCase());

  const toggleSaveWord = (word: string, meaning: string, sourceLang: 'en' | 'de' = 'en') => {
    setSavedVocab((prev) => {
      const exists = prev.some((i) => i.word.toLowerCase() === word.toLowerCase());
      const next = exists
        ? prev.filter((i) => i.word.toLowerCase() !== word.toLowerCase())
        : [{ word, meaning, champ: championName, sourceLang, savedAt: Date.now() }, ...prev].slice(0, 200);
      saveVocabList(next);
      return next;
    });
  };

  const audioBarShowing = Boolean(audioSrc && audioAvailable && story !== null);

  const displayedTimeForSync = isDraggingSeek ? dragSeekTime : currentTime;
  const effectiveSegments = useMemo(
    () => (syncSegments ? scaleSegmentsToDuration(syncSegments, duration) : null),
    [syncSegments, duration]
  );
  const displayedParagraphs = useMemo<string[]>(() => {
    if (!story) return [];
    if (storyLang === 'ar') return story.ar;
    if (storyLang === 'de') return effectiveSegments?.map((seg) => seg.text) ?? story.en;
    return story.en;
  }, [story, storyLang, effectiveSegments]);
  const sentenceTimings = useMemo(
    () => (effectiveSegments ? buildSentenceTimings(displayedParagraphs, effectiveSegments) : []),
    [displayedParagraphs, effectiveSegments]
  );
  const timingBySentence = useMemo(() => {
    const map = new Map<string, SentenceTiming>();
    for (const t of sentenceTimings) map.set(`${t.paraIdx}-${t.sentIdx}`, t);
    return map;
  }, [sentenceTimings]);
  const activeTimingIdx =
    sentenceTimings.length > 0 && (isPlaying || displayedTimeForSync > 0)
      ? sentenceTimings.findIndex((t, i) => {
          const nextStart = sentenceTimings[i + 1]?.start ?? Number.POSITIVE_INFINITY;
          return displayedTimeForSync >= t.start - 0.15 && displayedTimeForSync < Math.max(t.end, nextStart - 0.05);
        })
      : -1;
  const activeTiming = activeTimingIdx >= 0 ? sentenceTimings[activeTimingIdx] : null;

  useEffect(() => {
    if (!isPlaying || !autoScroll || !activeTiming) return;
    const node = segmentRefs.current[`${activeTiming.paraIdx}-${activeTiming.sentIdx}`];
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const topLimit = 72;
    const bottomLimit = window.innerHeight - 176; // clear of the fixed player + mobile nav
    if (rect.top >= topLimit && rect.bottom <= bottomLimit) return;
    node.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [activeTiming, isPlaying, autoScroll]);

  const handleJumpToSegment = (startSec: number) => {
    const el = audioRef.current;
    if (!el || !audioAvailable) return;
    try {
      const target = duration > 0 ? Math.min(duration, Math.max(0, startSec)) : Math.max(0, startSec);
      el.currentTime = target;
      setCurrentTime(target);
      void el.play().catch(() => {
        // ignore autoplay block
      });
    } catch {
      // ignore
    }
  };

  // Notify AppShell so floating Horus AI button shifts cleanly above the audio recorder
  // (Must run BEFORE any early return to satisfy React's Rules of Hooks!)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    document.body.classList.toggle('has-lore-audio-player', audioBarShowing);
    window.dispatchEvent(new CustomEvent('horus:audio-player-change', { detail: { open: audioBarShowing } }));
    return () => {
      document.body.classList.remove('has-lore-audio-player');
      window.dispatchEvent(new CustomEvent('horus:audio-player-change', { detail: { open: false } }));
    };
  }, [audioBarShowing]);

  if (story === null) {
    return <>{fallback || null}</>;
  }

  const activeIsAr = storyLang === 'ar';
  const paragraphs = displayedParagraphs;
  const needsClamp = !defaultExpanded && paragraphs.length > 5;
  const visibleParagraphs = expanded || !needsClamp ? paragraphs : paragraphs.slice(0, 5);
  const displayedTime = isDraggingSeek ? dragSeekTime : currentTime;
  const progressPct = duration > 0 ? Math.max(0, Math.min(100, (displayedTime / duration) * 100)) : 0;

  const bodyClass =
    fontSize === 'lg'
      ? activeIsAr
        ? 'text-[18px] sm:text-[19px] leading-[2.2]'
        : 'text-[17px] sm:text-[18px] leading-[1.95]'
      : fontSize === 'sm'
        ? activeIsAr
          ? 'text-[14px] leading-[2.0]'
          : 'text-[13.5px] leading-[1.8]'
        : activeIsAr
          ? 'text-[16px] sm:text-[17px] leading-[2.15]'
          : 'text-[15.5px] sm:text-[16.5px] leading-[1.9]';

  return (
    <article
      className={`riot-panel relative rounded-xl px-5 py-6 sm:px-9 sm:py-8 ${audioBarShowing ? 'pb-36 lg:pb-24' : ''}`}
      style={{
        borderTopColor: accentColor || 'rgba(217,168,78,0.55)',
        backgroundImage: `radial-gradient(ellipse 75% 40% at 50% 0%, ${accentColor || '#d9a84e'}1f, transparent 65%), linear-gradient(155deg, rgba(22, 30, 46, 0.92) 0%, rgba(11, 16, 28, 0.95) 55%, rgba(17, 24, 39, 0.94) 100%)`,
      }}
      aria-label={activeIsAr ? `قصة ${championName}` : `${championName} Story`}
    >
      <div className="w-full">
        {/* Minimal hairline toolbar */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b"
          style={{ borderColor: 'rgba(255,255,255,0.09)' }}
        >
          <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setStoryLang('ar');
                setActiveWord(null);
              }}
              aria-pressed={activeIsAr}
              className="pb-1 border-b-2 transition-colors cursor-pointer"
              style={{
                borderColor: activeIsAr ? '#d9a84e' : 'transparent',
                color: activeIsAr ? '#f8fafc' : 'var(--text-secondary)',
              }}
            >
              العربية
            </button>
            <button
              type="button"
              onClick={() => {
                setStoryLang('en');
                setActiveWord(null);
              }}
              aria-pressed={storyLang === 'en'}
              className="pb-1 border-b-2 transition-colors cursor-pointer"
              style={{
                borderColor: storyLang === 'en' ? '#d9a84e' : 'transparent',
                color: storyLang === 'en' ? '#f8fafc' : 'var(--text-secondary)',
              }}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => {
                setStoryLang('de');
                setActiveWord(null);
              }}
              aria-pressed={storyLang === 'de'}
              className="pb-1 border-b-2 transition-colors cursor-pointer"
              style={{
                borderColor: storyLang === 'de' ? '#d9a84e' : 'transparent',
                color: storyLang === 'de' ? '#f8fafc' : 'var(--text-secondary)',
              }}
            >
              Deutsch
            </button>
            {(savedVocab.length > 0 || !activeIsAr) && (
              <button
                type="button"
                onClick={() => setShowVocab((v) => !v)}
                aria-pressed={showVocab}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold cursor-pointer transition-colors hover:bg-white/[0.06]"
                style={{
                  borderColor: showVocab ? '#d9a84e' : 'rgba(255,255,255,0.14)',
                  color: showVocab ? '#f3cf7a' : 'var(--text-secondary)',
                  backgroundColor: showVocab ? 'rgba(217,168,78,0.12)' : 'transparent',
                }}
              >
                <Bookmark className="w-3 h-3" />
                <span>
                  {lang !== 'en' ? `كلماتي (${savedVocab.length})` : `My Words (${savedVocab.length})`}
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px] font-semibold">
            {syncSegments && syncSegments.length > 0 && (
              <button
                type="button"
                onClick={() => setAutoScroll((v) => !v)}
                aria-pressed={autoScroll}
                title={activeIsAr ? 'المتابعة التلقائية مع الصوت' : 'Auto-scroll with audio'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold cursor-pointer transition-colors hover:bg-white/[0.06]"
                style={{
                  borderColor: autoScroll ? 'rgba(217,168,78,0.55)' : 'rgba(255,255,255,0.14)',
                  backgroundColor: autoScroll ? 'rgba(217,168,78,0.12)' : 'transparent',
                  color: autoScroll ? '#f3cf7a' : 'var(--text-secondary)',
                }}
              >
                <Headphones className="w-3 h-3" />
                <span>{activeIsAr ? (autoScroll ? 'تزامن تلقائي' : 'تزامن يدوي') : (autoScroll ? 'Auto-scroll' : 'Scroll off')}</span>
              </button>
            )}
            <div className="flex items-center gap-1">
              {(['sm', 'md', 'lg'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setFontSize(sz)}
                  aria-pressed={fontSize === sz}
                  className="w-7 h-7 rounded-md transition-colors cursor-pointer"
                  style={{
                    backgroundColor: fontSize === sz ? 'rgba(255,255,255,0.09)' : 'transparent',
                    color: fontSize === sz ? '#f8fafc' : 'var(--text-secondary)',
                  }}
                >
                  {sz === 'sm' ? 'A-' : sz === 'lg' ? 'A+' : 'A'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Helpful 1-line hint when reading in English or German */}
        {!activeIsAr && (
          <p className="text-[11.5px] mb-5 flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
            <Languages className="w-3.5 h-3.5 shrink-0 text-[#d9a84e]" />
            <span>
              اضغط على <strong className="text-zinc-200">{storyLang === 'de' ? 'أي كلمة ألمانية' : 'أي كلمة إنجليزية'}</strong> لمعرفة معناها ونطقها وحفظها، أو اضغط أيقونة <strong className="text-zinc-200">الترجمة</strong> جنب أي جملة لترجمتها تحتها.
            </span>
          </p>
        )}

        {/* Saved vocabulary study drawer */}
        {showVocab && (
          <div
            className="mb-6 rounded-xl border p-4 space-y-3"
            style={{ borderColor: 'rgba(217,168,78,0.35)', backgroundColor: 'rgba(9,13,22,0.75)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <h5 className="text-xs font-black text-[#f3cf7a] flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5" />
                <span>
                  {lang !== 'en'
                    ? `الكلمات المحفوظة للمذاكرة (${savedVocab.length})`
                    : `Saved Vocabulary (${savedVocab.length})`}
                </span>
              </h5>
              <button
                type="button"
                onClick={() => setShowVocab(false)}
                className="p-1 rounded hover:bg-white/10 cursor-pointer"
                style={{ color: 'var(--text-secondary)' }}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {savedVocab.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {lang !== 'en'
                  ? 'لسه مفيش كلمات محفوظة — افتح القصة بالإنجليزي واضغط على أي كلمة واحفظها!'
                  : 'No saved words yet — click any English word in the story to save it!'}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {savedVocab.map((item) => (
                  <div
                    key={item.word}
                    className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
                    style={{ borderColor: 'rgba(255,255,255,0.08)', backgroundColor: 'rgba(255,255,255,0.03)' }}
                  >
                    <div className="min-w-0">
                      <div dir="ltr" className="text-xs font-black text-white truncate">
                        {item.word}
                      </div>
                      <div dir="rtl" className="text-[11px] text-[#f3cf7a] truncate">
                        {item.meaning}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => speakWord(item.word, item.sourceLang || 'en')}
                        title="نطق الكلمة"
                        className="p-1.5 rounded-md hover:bg-white/10 cursor-pointer text-zinc-300"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSaveWord(item.word, item.meaning)}
                        title="حذف"
                        className="p-1.5 rounded-md hover:bg-rose-500/20 cursor-pointer text-zinc-400 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Story prose — always the displayed story text; segment timings only
            drive the highlight, so reworded segment text never replaces it. */}
        {story === undefined ? (
          <div className="py-10 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            {lang !== 'en' ? 'جارٍ تحميل القصة...' : 'Loading story...'}
          </div>
        ) : (
        <div
          dir={activeIsAr ? 'rtl' : 'ltr'}
          className={`space-y-2 ${activeIsAr ? 'text-right' : 'text-left'}`}
        >
          {(effectiveSegments ? paragraphs : visibleParagraphs).map((paragraph, pIdx) => {
            const sentences = splitSentences(paragraph);
            const paraActive = activeTiming?.paraIdx === pIdx;
            const firstPara = pIdx === 0 && !effectiveSegments;
            return (
              <div
                key={pIdx}
                className={
                  effectiveSegments
                    ? 'group relative ps-3 pe-1 py-1.5 transition-colors duration-300 border-s-2'
                    : `space-y-2.5 ${firstPara ? 'border-s-2 ps-4 sm:ps-5' : ''}`
                }
                style={{
                  borderColor: effectiveSegments
                    ? paraActive ? '#d9a84e' : 'transparent'
                    : firstPara ? '#d9a84e' : undefined,
                  backgroundColor: paraActive ? 'rgba(217,168,78,0.07)' : 'transparent',
                }}
              >
                <p
                  className={`${
                    firstPara
                      ? activeIsAr
                        ? 'text-[17.5px] sm:text-[19px] leading-[2.15] font-medium'
                        : 'text-[16.5px] sm:text-[18px] leading-[1.95] font-medium'
                      : bodyClass
                  } max-w-none leading-relaxed`}
                  style={{ color: firstPara ? '#f8fafc' : '#d8dde6' }}
                >
                  {sentences.map((sentence, sIdx) => {
                    const sKey = `${pIdx}-${sIdx}`;
                    const timing = timingBySentence.get(sKey);
                    const isActive =
                      !!activeTiming && activeTiming.paraIdx === pIdx && activeTiming.sentIdx === sIdx;
                    const st = sentenceTrans[sKey];
                    return (
                      <React.Fragment key={sKey}>
                        <span
                          ref={(el) => { segmentRefs.current[sKey] = el; }}
                          onClick={timing ? () => handleJumpToSegment(timing.start) : undefined}
                          title={timing && activeIsAr ? 'اضغط لتشغيل الصوت من هنا' : undefined}
                          className={`rounded transition-colors duration-300 ${timing ? 'cursor-pointer' : ''}`}
                          style={{
                            color: isActive
                              ? '#ffffff'
                              : activeTiming ? 'rgba(203,213,225,0.72)' : undefined,
                            fontWeight: isActive ? 700 : undefined,
                            backgroundColor: isActive ? 'rgba(217,168,78,0.24)' : 'transparent',
                            boxShadow: isActive ? '0 0 0 2px rgba(217,168,78,0.24)' : undefined,
                            scrollMarginTop: '96px',
                            scrollMarginBottom: '192px',
                          }}
                        >
                          {activeIsAr
                            ? sentence
                            : sentence.split(/(\s+)/).map((tok, tIdx) => {
                                if (/^\s+$/.test(tok)) return tok;
                                return (
                                  <button
                                    key={tIdx}
                                    type="button"
                                    onClick={(e) => { e.stopPropagation(); void handleWordClick(tok); }}
                                    className="inline p-0 m-0 bg-transparent border-0 text-inherit font-inherit cursor-pointer rounded-sm transition-colors hover:text-[#f3cf7a] hover:bg-[#d9a84e]/15"
                                  >
                                    {tok}
                                  </button>
                                );
                              })}
                        </span>
                        {!activeIsAr && (
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); void handleToggleSentence(sKey, sentence); }}
                            title="ترجم الجملة للعربي"
                            aria-label="Translate sentence to Arabic"
                            className="inline-flex align-middle items-center justify-center mx-1 w-5 h-5 rounded-md border transition-colors cursor-pointer hover:bg-[#d9a84e]/20"
                            style={{
                              borderColor: st?.open ? 'rgba(217,168,78,0.65)' : 'rgba(255,255,255,0.14)',
                              color: st?.open ? '#f3cf7a' : 'rgba(203,213,225,0.65)',
                              backgroundColor: st?.open ? 'rgba(217,168,78,0.14)' : 'transparent',
                            }}
                          >
                            <Languages className="w-3 h-3" />
                          </button>
                        )}{' '}
                      </React.Fragment>
                    );
                  })}
                </p>
                {!activeIsAr &&
                  sentences.map((_, sIdx) => {
                    const sKey = `${pIdx}-${sIdx}`;
                    const st = sentenceTrans[sKey];
                    if (!st?.open) return null;
                    return (
                      <div
                        key={`tr-${sKey}`}
                        dir="rtl"
                        className="text-right rounded-lg border-s-2 px-3.5 py-2 text-[13.5px] leading-7"
                        style={{
                          borderColor: '#d9a84e',
                          backgroundColor: 'rgba(217,168,78,0.08)',
                          color: '#f1f5f9',
                        }}
                      >
                        {st.loading ? (
                          <span className="inline-flex items-center gap-1.5 text-xs text-zinc-300">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#d9a84e]" />
                            جارٍ الترجمة...
                          </span>
                        ) : st.error ? (
                          <span className="text-xs text-rose-300">تعذرت الترجمة الآن، جرّب تاني.</span>
                        ) : (
                          st.text
                        )}
                      </div>
                    );
                  })}
              </div>
            );
          })}
        </div>
        )}

        {!effectiveSegments && needsClamp && (
          <div className="pt-8 text-center">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-xs font-bold cursor-pointer transition-colors hover:bg-white/[0.06]"
              style={{ borderColor: 'rgba(217,168,78,0.45)', color: '#f3cf7a' }}
            >
              {expanded ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  <span>{activeIsAr ? 'طي القصة' : 'Collapse'}</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  <span>
                    {activeIsAr
                      ? `أكمل القراءة (${paragraphs.length - 5} فقرة)`
                      : `Continue reading (${paragraphs.length - 5} more)`}
                  </span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Floating word translation card via portal — immune to parent transforms */}
      {typeof document !== 'undefined' &&
        activeWord &&
        createPortal(
          <div
            dir="rtl"
            className={`fixed inset-x-0 z-[44] flex justify-center px-4 pointer-events-none ${
              audioBarShowing ? 'bottom-[142px] lg:bottom-[76px]' : 'bottom-[78px] lg:bottom-6'
            }`}
          >
            <div
              className="pointer-events-auto w-full max-w-sm rounded-xl border p-3.5 shadow-2xl space-y-2.5"
              style={{
                backgroundColor: '#0e1422',
                borderColor: 'rgba(217,168,78,0.5)',
                boxShadow: '0 20px 50px rgba(0,0,0,0.65)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span dir="ltr" className="text-base font-black text-white truncate">
                    {activeWord.word}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakWord(activeWord.word, activeWord.sourceLang)}
                    title="اسمع نطق الكلمة"
                    className="p-1.5 rounded-lg border border-white/10 hover:bg-white/10 cursor-pointer text-[#f3cf7a]"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveWord(null)}
                  className="p-1 rounded-md hover:bg-white/10 cursor-pointer text-zinc-400"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="text-sm font-bold text-[#f3cf7a] min-h-[24px]">
                {activeWord.loading ? (
                  <span className="inline-flex items-center gap-1.5 text-xs text-zinc-300">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#d9a84e]" />
                    جارٍ الترجمة...
                  </span>
                ) : activeWord.error ? (
                  <span className="text-xs text-rose-300">تعذر جلب المعنى الآن.</span>
                ) : (
                  activeWord.meaning
                )}
              </div>

              {!activeWord.loading && !activeWord.error && activeWord.meaning && (
                <button
                  type="button"
                  onClick={() => toggleSaveWord(activeWord.word, activeWord.meaning, activeWord.sourceLang)}
                  className="w-full py-2 rounded-lg border text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  style={{
                    borderColor: isWordSaved(activeWord.word)
                      ? 'rgba(52,211,153,0.5)'
                      : 'rgba(217,168,78,0.5)',
                    backgroundColor: isWordSaved(activeWord.word)
                      ? 'rgba(52,211,153,0.14)'
                      : 'rgba(217,168,78,0.14)',
                    color: isWordSaved(activeWord.word) ? '#6ee7b7' : '#f3cf7a',
                  }}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>
                    {isWordSaved(activeWord.word) ? 'محفوظة في كلماتي ✓' : 'حفظ في كلماتي'}
                  </span>
                </button>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* Persistent audio element so playback continues even if bar is minimized */}
      {audioSrc && audioAvailable && (
        <audio
          ref={audioRef}
          key={audioSrc}
          src={audioSrc}
          preload="metadata"
          onPlay={() => {
            setIsPlaying(true);
            setIsBuffering(false);
          }}
          onPause={(e) => {
            setIsPlaying(false);
            const t = e.currentTarget.currentTime;
            const d = e.currentTarget.duration;
            latestTimeRef.current = t;
            if (Number.isFinite(d) && d > 0) latestDurationRef.current = d;
            persistAudioPos(getAudioPosKey(slug, storyLang), t, d);
          }}
          onEnded={() => {
            setIsPlaying(false);
            setIsBuffering(false);
            latestTimeRef.current = 0;
            pendingRestoreTimeRef.current = null;
            persistAudioPos(getAudioPosKey(slug, storyLang), 0, 0);
          }}
          onWaiting={() => setIsBuffering(true)}
          onPlaying={() => setIsBuffering(false)}
          onCanPlay={() => setIsBuffering(false)}
          onLoadedMetadata={(e) => {
            const dur = e.currentTarget.duration;
            if (Number.isFinite(dur) && dur > 0) {
              setDuration(dur);
              latestDurationRef.current = dur;
            }
            const restore = pendingRestoreTimeRef.current;
            if (restore && restore > 3 && (!Number.isFinite(dur) || dur <= 0 || restore < dur - 5)) {
              try {
                e.currentTarget.currentTime = restore;
                setCurrentTime(restore);
                latestTimeRef.current = restore;
              } catch {
                // ignore seek errors
              }
            }
            pendingRestoreTimeRef.current = null;
            e.currentTarget.playbackRate = playbackRate;
          }}
          onDurationChange={(e) => {
            const dur = e.currentTarget.duration;
            if (Number.isFinite(dur) && dur > 0) {
              setDuration(dur);
              latestDurationRef.current = dur;
            }
          }}
          onTimeUpdate={(e) => {
            const t = e.currentTarget.currentTime;
            latestTimeRef.current = t;
            if (!isDraggingSeek) setCurrentTime(t);
            const now = Date.now();
            if (now - lastSavedAtRef.current >= 1500) {
              lastSavedAtRef.current = now;
              persistAudioPos(getAudioPosKey(slug, storyLang), t, e.currentTarget.duration);
            }
          }}
          onError={() => {
            setIsPlaying(false);
            setIsBuffering(false);
            setAudioAvailable(false);
          }}
        />
      )}

      {/* Rock-solid Fixed-Bottom Audio Recorder Bar (portaled to document.body) */}
      {typeof document !== 'undefined' &&
        audioBarShowing &&
        createPortal(
          <div
            className="fixed bottom-[64px] lg:bottom-0 inset-x-0 z-40 border-t backdrop-blur-md"
            role="region"
            aria-label={activeIsAr ? `مشغل صوت قصة ${championName}` : `${championName} audio player`}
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
                    {activeIsAr ? `قصة ${championName}` : `${championName} Story`}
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
                  {formatAudioTime(displayedTime)} / {formatAudioTime(duration)}
                </span>
              </div>

              {/* Pixel-accurate pointer seek track (100% immune to RTL range quirks) */}
              <div
                ref={seekBarRef}
                dir="ltr"
                role="slider"
                tabIndex={0}
                aria-label={activeIsAr ? 'تقديم أو تأخير الصوت' : 'Seek audio'}
                aria-valuemin={0}
                aria-valuemax={Math.round(duration)}
                aria-valuenow={Math.round(displayedTime)}
                onPointerDown={handleSeekPointerDown}
                onPointerMove={handleSeekPointerMove}
                onPointerUp={handleSeekPointerUp}
                onPointerCancel={handleSeekPointerCancel}
                onKeyDown={handleSeekKeyDown}
                className="relative h-5 flex items-center select-none touch-none cursor-pointer group"
              >
                <div className="relative w-full h-1.5 group-hover:h-2 transition-all rounded-full bg-white/15 pointer-events-none">
                  <div
                    className="absolute top-0 bottom-0 left-0 rounded-full"
                    style={{ width: `${progressPct}%`, backgroundColor: '#d9a84e' }}
                  />
                  <div
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full border-2 border-[#090d16] shadow transition-transform group-hover:scale-110"
                    style={{ left: `${progressPct}%`, backgroundColor: '#f3cf7a' }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 items-center gap-2">
                <div />

                <div className="flex items-center justify-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => handleSkip(-5)}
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
                    {isBuffering && isPlaying ? (
                      <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                    ) : isPlaying ? (
                      <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current ml-0.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSkip(5)}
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
                    onClick={handleCycleSpeed}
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
          </div>,
          document.body
        )}
    </article>
  );
};
