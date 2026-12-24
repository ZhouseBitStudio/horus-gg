import { navigateRoute } from '../utils/navigation';
import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, History, ImagePlus, Loader2, Maximize2, MessageSquare, Mic, Plus, Send, Sparkles, Square, ThumbsDown, ThumbsUp, Trash2, X } from 'lucide-react';
import { BRAND_MARK } from './brandMark';
import { MatchAnalyzerPanel, type MatchAnalysisResult } from './MatchAnalyzerPanel';
import { fetchBootstrapSlice } from '../utils/cachedFetch';
import type { Lang } from '../types';
import { INITIAL_CREATORS } from '../data/creatorsData';
import { fetchKickLiveStreams, fetchTwitchOpenLiveStreams, type LiveTwitchStreamInfo } from '../services/riotApi';
import {
  buildCoachContext,
  type CoachWrLiveStat,
  buildLiveCreatorsSummary,
  findMatchedCreators,
  type CoachGameScope,
  type CoachMatchesSnapshot,
} from '../utils/coachKnowledge';
import { getPlayerProfileLine, learnFromUserMessage, recordCoachFeedback } from '../utils/coachMemory';
import {
  splitTextWithEntities,
  type CoachChampInfo,
  type CoachCreatorInfo,
  type CoachItemInfo,
  type CoachRuneInfo,
} from '../utils/coachItemMatcher';

interface CoachMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  matchAnalysis?: MatchAnalysisResult;
  matchNote?: string;
  matchPreviewUrl?: string;
}

interface CoachModalProps {
  open: boolean;
  onClose: () => void;
  expanded?: boolean;
  dockSide?: 'left' | 'right';
  audioPlayerOpen?: boolean;
  onToggleExpand?: () => void;
  lang: Lang;
  defaultGame?: CoachGameScope;
  liveTwitchMap?: Record<string, LiveTwitchStreamInfo>;
  liveKickMap?: Record<string, LiveTwitchStreamInfo>;
  liveYoutubeMap?: Record<string, LiveTwitchStreamInfo>;
}

const QUICK_PROMPTS: Record<CoachGameScope, Array<{ ar: string; en: string }>> = {
  all: [
    { ar: 'إزاي أعمل Carry في الرانك؟', en: 'How do I carry solo queue?' },
    { ar: 'تريكة وبيلد Yasuo', en: 'Yasuo pro tricks & build' },
    { ar: 'إزاي أكسر التانكات؟', en: 'How do I counter tanks?' },
    { ar: 'تريكة Jump Peeking في VALORANT', en: 'VALORANT Jump Peeking trick' },
  ],
  'wild-rift': [
    { ar: 'تريكة وبيلد Lee Sin في Wild Rift', en: 'Wild Rift Lee Sin tricks & build' },
    { ar: 'أحسن أدوات ضد التانكات', en: 'Best anti-tank items in Wild Rift' },
    { ar: 'إزاي أتحكم في الـ Dragon والـ Baron؟', en: 'Playing around Dragon & Baron?' },
  ],
  'lol-pc': [
    { ar: 'تريكة وبيلد Zed في LoL PC', en: 'LoL PC Zed tricks & build' },
    { ar: 'إزاي أعمل Wave Management صح؟', en: 'Wave management guide?' },
    { ar: 'تريكة Thresh و Lux', en: 'Thresh & Lux botlane tricks' },
  ],
  valorant: [
    { ar: 'قاعدة الـ Economy في VALORANT', en: 'VALORANT economy rules' },
    { ar: 'تريكة Deadzoning و Slicing the Pie', en: 'Deadzoning & Slicing the Pie' },
    { ar: 'أحسن Crosshairs للمحترفين', en: 'Best pro VALORANT crosshairs' },
  ],
};

const COACH_LEGACY_KEY = 'horus_coach_messages_v1';
const COACH_THREADS_KEY = 'horus_coach_threads_v1';

interface CoachThread {
  id: string;
  title: string;
  game: CoachGameScope;
  messages: CoachMessage[];
  matchAnalysis?: MatchAnalysisResult;
  matchNote?: string;
  updatedAt: number;
}

function makeThreadTitle(messages: CoachMessage[], fallbackAr: string): string {
  const firstUser = messages.find((m) => m.role === 'user');
  if (!firstUser) return fallbackAr;
  const clean = firstUser.content.replace(/\s+/g, ' ').trim();
  return clean.length > 38 ? `${clean.slice(0, 38)}…` : clean;
}

function loadSavedThreads(): CoachThread[] {
  try {
    const raw = localStorage.getItem(COACH_THREADS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed
          .filter(
            (t): t is CoachThread =>
              Boolean(
                t &&
                  typeof t.id === 'string' &&
                  typeof t.title === 'string' &&
                  Array.isArray(t.messages)
              )
          )
          .slice(0, 25);
      }
    }
    const legacyRaw = localStorage.getItem(COACH_LEGACY_KEY);
    if (legacyRaw) {
      const legacyParsed = JSON.parse(legacyRaw);
      if (Array.isArray(legacyParsed) && legacyParsed.length > 0) {
        const msgs = legacyParsed
          .filter(
            (m): m is CoachMessage =>
              Boolean(m && typeof m.id === 'string' && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
          )
          .slice(-40);
        if (msgs.length > 0) {
          return [
            {
              id: `t-${Date.now()}`,
              title: makeThreadTitle(msgs, 'محادثة سابقة'),
              game: 'all',
              messages: msgs,
              updatedAt: Date.now(),
            },
          ];
        }
      }
    }
    return [];
  } catch {
    return [];
  }
}

function renderBidiSafeText(val: string): React.ReactNode {
  const tokens = val.split(/([A-Za-z][A-Za-z0-9'’.:+\- ]*[A-Za-z0-9]|[A-Za-z])/g);
  return tokens.map((tok, i) =>
    /^[A-Za-z]/.test(tok) ? (
      <bdi key={i} dir="ltr" style={{ unicodeBidi: 'isolate' }}>
        {tok}
      </bdi>
    ) : (
      <React.Fragment key={i}>{tok}</React.Fragment>
    )
  );
}

function renderPlainWithItems(
  text: string,
  onClickItem: (item: CoachItemInfo) => void,
  onSelectChamp: (champ: CoachChampInfo) => void,
  onSelectCreator: (creator: CoachCreatorInfo) => void,
  onSelectRune: (rune: CoachRuneInfo) => void,
  isBold = false
): React.ReactNode {
  const segments = splitTextWithEntities(text);
  return segments.map((seg, idx) => {
    if (seg.type === 'item') {
      return (
        <button
          key={idx}
          type="button"
          dir="ltr"
          onClick={() => onClickItem(seg.item)}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 mx-0.5 rounded border align-middle cursor-pointer transition-colors hover:bg-white/[0.08]"
          style={{
            unicodeBidi: 'isolate',
            backgroundColor: 'rgba(205, 174, 110, 0.12)',
            borderColor: 'rgba(205, 174, 110, 0.35)',
            color: 'var(--brand-gold)',
            fontWeight: 700,
          }}
        >
          <img
            src={seg.item.icon}
            alt={seg.item.name}
            width={15}
            height={15}
            loading="lazy"
            className="w-[15px] h-[15px] rounded-sm object-cover shrink-0"
          />
          <span>{seg.label}</span>
        </button>
      );
    }
    if (seg.type === 'champ') {
      return (
        <button
          key={idx}
          type="button"
          dir="ltr"
          onClick={() => onSelectChamp(seg.champ)}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 mx-0.5 rounded-full border align-middle cursor-pointer transition-colors hover:bg-white/[0.08]"
          style={{
            unicodeBidi: 'isolate',
            backgroundColor: 'rgba(56, 189, 248, 0.10)',
            borderColor: 'rgba(56, 189, 248, 0.32)',
            color: 'var(--accent-blue)',
            fontWeight: 700,
          }}
        >
          <img
            src={seg.champ.icon}
            alt={seg.champ.name}
            width={16}
            height={16}
            loading="lazy"
            className="w-4 h-4 rounded-full object-cover shrink-0"
          />
          <span>{seg.label}</span>
        </button>
      );
    }
    if (seg.type === 'rune') {
      return (
        <button
          key={idx}
          type="button"
          dir="ltr"
          onClick={() => onSelectRune(seg.rune)}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 mx-0.5 rounded-full border align-middle cursor-pointer transition-colors hover:bg-white/[0.08]"
          style={{
            unicodeBidi: 'isolate',
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            borderColor: 'rgba(16, 185, 129, 0.35)',
            color: '#34d399',
            fontWeight: 700,
          }}
        >
          <img
            src={seg.rune.icon}
            alt={seg.rune.name}
            width={15}
            height={15}
            loading="lazy"
            className="w-[15px] h-[15px] rounded-full object-cover shrink-0"
          />
          <span>{seg.label}</span>
        </button>
      );
    }
    if (seg.type === 'creator') {
      return (
        <button
          key={idx}
          type="button"
          dir="ltr"
          onClick={() => onSelectCreator(seg.creator)}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 mx-0.5 rounded-full border align-middle cursor-pointer transition-colors hover:bg-white/[0.08]"
          style={{
            unicodeBidi: 'isolate',
            backgroundColor: 'rgba(168, 85, 247, 0.12)',
            borderColor: 'rgba(168, 85, 247, 0.35)',
            color: '#d8b4fe',
            fontWeight: 700,
          }}
        >
          {seg.creator.avatar && (
            <img
              src={seg.creator.avatar}
              alt={seg.creator.name}
              width={16}
              height={16}
              loading="lazy"
              className="w-4 h-4 rounded-full object-cover shrink-0"
            />
          )}
          <span>{seg.label}</span>
        </button>
      );
    }
    return isBold ? (
      <strong key={idx} className="font-extrabold" style={{ color: 'var(--text-primary)' }}>
        {renderBidiSafeText(seg.value)}
      </strong>
    ) : (
      <React.Fragment key={idx}>{renderBidiSafeText(seg.value)}</React.Fragment>
    );
  });
}

function renderInlineParts(
  text: string,
  onClickItem: (item: CoachItemInfo) => void,
  onSelectChamp: (champ: CoachChampInfo) => void,
  onSelectCreator: (creator: CoachCreatorInfo) => void,
  onSelectRune: (rune: CoachRuneInfo) => void
): React.ReactNode {
  const parts = text.split(/(\[[^\]]+\]\((?:https?:\/\/[^\s)]+|(?:#\/|\/)[^\s)]+)\)|https?:\/\/[^\s)]+|\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    const mdHash = part.match(/^\[([^\]]+)\]\(((?:#\/|\/)[^\s)]+)\)$/);
    if (mdHash) {
      return (
        <button
          key={idx}
          type="button"
          onClick={() => {
            navigateRoute(mdHash[2]);
          }}
          className="underline font-bold cursor-pointer hover:opacity-80"
          style={{ color: 'var(--brand-gold)' }}
        >
          {mdHash[1]}
        </button>
      );
    }
    const mdLink = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (mdLink) {
      return (
        <a
          key={idx}
          href={mdLink[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="underline font-bold hover:opacity-80"
          style={{ color: 'var(--accent-blue)' }}
        >
          {mdLink[1]}
        </a>
      );
    }
    if (/^https?:\/\/[^\s)]+$/.test(part)) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="underline font-semibold break-all hover:opacity-80"
          style={{ color: 'var(--accent-blue)' }}
        >
          {part}
        </a>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <React.Fragment key={idx}>
          {renderPlainWithItems(part.slice(2, -2), onClickItem, onSelectChamp, onSelectCreator, onSelectRune, true)}
        </React.Fragment>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <React.Fragment key={idx}>
          {renderPlainWithItems(part.slice(1, -1), onClickItem, onSelectChamp, onSelectCreator, onSelectRune, true)}
        </React.Fragment>
      );
    }
    return (
      <React.Fragment key={idx}>
        {renderPlainWithItems(part.replace(/[*_`]+/g, ''), onClickItem, onSelectChamp, onSelectCreator, onSelectRune, false)}
      </React.Fragment>
    );
  });
}

function detectTextDir(text: string): 'rtl' | 'ltr' {
  return /[\u0600-\u06FF]/.test(text) ? 'rtl' : 'ltr';
}

function renderFormattedText(
  raw: string,
  onClickItem: (item: CoachItemInfo) => void,
  onSelectChamp: (champ: CoachChampInfo) => void,
  onSelectCreator: (creator: CoachCreatorInfo) => void,
  onSelectRune: (rune: CoachRuneInfo) => void
): React.ReactNode {
  const lines = raw.trim().split('\n');
  const blocks: React.ReactNode[] = [];

  lines.forEach((rawLine, idx) => {
    let line = rawLine.trim();
    if (!line) return;
    if (/^[-=_*~]{2,}$/.test(line)) return;
    if (/^\|[\s|:-]+\|$/.test(line)) return;
    if (/^\|.+\|$/.test(line)) {
      line = line
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean)
        .join(' — ');
      if (!line) return;
    }
    line = line.replace(/^>\s*/, '').replace(/[*_`]+/g, '').trim();
    if (!line) return;

    const headingMatch = line.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      blocks.push(
        <div
          key={idx}
          className="font-extrabold text-[12px] pt-1.5 first:pt-0 pb-0.5"
          style={{ color: 'var(--brand-gold)' }}
        >
          {renderInlineParts(headingMatch[1], onClickItem, onSelectChamp, onSelectCreator, onSelectRune)}
        </div>
      );
      return;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      blocks.push(
        <div key={idx} className="flex items-start gap-1.5 ps-1">
          <span className="mt-[2px] text-[10px] shrink-0" style={{ color: 'var(--brand-gold)' }}>
            ●
          </span>
          <span className="flex-1">{renderInlineParts(bulletMatch[1], onClickItem, onSelectChamp, onSelectCreator, onSelectRune)}</span>
        </div>
      );
      return;
    }

    const numMatch = line.match(/^(\d+\.)\s+(.+)$/);
    if (numMatch) {
      blocks.push(
        <div key={idx} className="flex items-start gap-1.5 ps-0.5">
          <span className="font-extrabold shrink-0" style={{ color: 'var(--brand-gold)' }}>
            {numMatch[1]}
          </span>
          <span className="flex-1">{renderInlineParts(numMatch[2], onClickItem, onSelectChamp, onSelectCreator, onSelectRune)}</span>
        </div>
      );
      return;
    }

    blocks.push(
      <p key={idx} className="leading-relaxed">
        {renderInlineParts(line, onClickItem, onSelectChamp, onSelectCreator, onSelectRune)}
      </p>
    );
  });

  return <div className="space-y-1.5">{blocks}</div>;
}

export const CoachModal: React.FC<CoachModalProps> = ({
  open,
  onClose,
  expanded,
  dockSide = 'right',
  audioPlayerOpen = false,
  onToggleExpand,
  lang,
  defaultGame = 'all',
  liveTwitchMap,
  liveKickMap,
  liveYoutubeMap,
}) => {
  const [game, setGame] = useState<CoachGameScope>(defaultGame);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [threads, setThreads] = useState<CoachThread[]>(() => loadSavedThreads());
  const [activeThreadId, setActiveThreadId] = useState<string>(() => {
    const initial = loadSavedThreads();
    return initial[0]?.id || `t-${Date.now()}`;
  });
  const [messages, setMessages] = useState<CoachMessage[]>(() => {
    const initial = loadSavedThreads();
    return initial[0]?.messages || [];
  });
  const [internalExpanded, setInternalExpanded] = useState(false);
  const isExpanded = expanded ?? internalExpanded;
  const toggleExpanded = () => {
    if (onToggleExpand) onToggleExpand();
    else setInternalExpanded((v) => !v);
  };
  const [showHistory, setShowHistory] = useState(false);
  // Always open Sobek AI on the Chat view first (both small floating icon & full /horus-ai page).
  // Image Analyzer is a feature launched from inside the chat and saved back into the thread.
  const [panelMode, setPanelMode] = useState<'chat' | 'analyze'>('chat');
  const [activeMatchAnalysis, setActiveMatchAnalysis] = useState<MatchAnalysisResult | null>(() => {
    const initial = loadSavedThreads();
    return initial[0]?.matchAnalysis || null;
  });
  const [activeMatchNote, setActiveMatchNote] = useState<string>(() => {
    const initial = loadSavedThreads();
    return initial[0]?.matchNote || '';
  });
  const [viewingAnalysis, setViewingAnalysis] = useState<MatchAnalysisResult | null>(null);
  const [viewingPreviewUrl, setViewingPreviewUrl] = useState<string | null>(null);
  const [analyzerKey, setAnalyzerKey] = useState(0);
  const [matchesSnapshot, setMatchesSnapshot] = useState<CoachMatchesSnapshot | null>(null);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, 'up' | 'down'>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const speechRecRef = useRef<{ stop: () => void; abort?: () => void } | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  const discardRecRef = useRef(false);

  const blobToWav16k = async (blob: Blob): Promise<Blob> => {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const decoded = await ctx.decodeAudioData(await blob.arrayBuffer());
      const targetRate = 16000;
      const offline = new OfflineAudioContext(1, Math.max(1, Math.ceil(decoded.duration * targetRate)), targetRate);
      const src = offline.createBufferSource();
      src.buffer = decoded;
      src.connect(offline.destination);
      src.start(0);
      const rendered = await offline.startRendering();
      await ctx.close().catch(() => {});
      const samples = rendered.getChannelData(0);
      const wavBuf = new ArrayBuffer(44 + samples.length * 2);
      const view = new DataView(wavBuf);
      const ws = (o: number, s: string) => {
        for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i));
      };
      ws(0, 'RIFF');
      view.setUint32(4, 36 + samples.length * 2, true);
      ws(8, 'WAVEfmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, targetRate, true);
      view.setUint32(28, targetRate * 2, true);
      view.setUint16(32, 2, true);
      view.setUint16(34, 16, true);
      ws(36, 'data');
      view.setUint32(40, samples.length * 2, true);
      for (let i = 0; i < samples.length; i++) {
        const s = Math.max(-1, Math.min(1, samples[i]));
        view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      }
      return new Blob([wavBuf], { type: 'audio/wav' });
    } catch {
      return blob;
    }
  };

  const startMediaRecorderStt = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVoiceError(lang === 'ar' ? 'المايك غير مدعوم في هذا المتصفح' : 'Microphone not supported in this browser');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : '';
      const rec = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      audioChunksRef.current = [];
      mediaRecRef.current = rec;
      const autoStopTimer = window.setTimeout(() => {
        if (rec.state === 'recording') {
          rec.stop();
          setRecording(false);
        }
      }, 20000);

      rec.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      rec.onstop = async () => {
        window.clearTimeout(autoStopTimer);
        stream.getTracks().forEach((t) => t.stop());
        if (discardRecRef.current) {
          discardRecRef.current = false;
          audioChunksRef.current = [];
          return;
        }
        const rawBlob = new Blob(audioChunksRef.current, { type: rec.mimeType || 'audio/webm' });
        audioChunksRef.current = [];
        if (rawBlob.size < 400) {
          setVoiceError(lang === 'ar' ? 'لم يتم التقاط صوت — جرب تتكلم أوضح' : 'No audio captured — try again');
          return;
        }
        setTranscribing(true);
        try {
          const wavBlob = await blobToWav16k(rawBlob);
          const fd = new FormData();
          fd.append('audio', wavBlob, wavBlob.type.includes('wav') ? 'voice.wav' : 'voice.webm');
          fd.append('lang', lang);
          const res = await fetch('/api/coach-stt', {
            method: 'POST',
            body: fd,
            signal: AbortSignal.timeout(14000),
          });
          if (res.ok) {
            const json = (await res.json()) as { ok?: boolean; text?: string };
            if (json.ok && json.text) {
              setInput((prev) => (prev.trim() ? `${prev.trim()} ${json.text}` : json.text || ''));
              return;
            }
          }
          setVoiceError(lang === 'ar' ? 'تعذر فهم الصوت — جرب تاني' : 'Could not transcribe audio — try again');
        } catch {
          setVoiceError(lang === 'ar' ? 'خطأ في تحويل الصوت' : 'Voice transcription error');
        } finally {
          setTranscribing(false);
        }
      };

      rec.start();
      setRecording(true);
    } catch {
      setRecording(false);
      setVoiceError(lang === 'ar' ? 'يرجى السماح بإذن المايك من المتصفح' : 'Please allow microphone permission');
    }
  };

  const toggleVoiceRecord = async () => {
    if (loading || transcribing) return;
    setVoiceError(null);
    if (recording) {
      if (speechRecRef.current) {
        speechRecRef.current.stop();
        speechRecRef.current = null;
      }
      if (mediaRecRef.current && mediaRecRef.current.state === 'recording') {
        mediaRecRef.current.stop();
      }
      setRecording(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        onresult: (e: { results: ArrayLike<{ isFinal?: boolean; 0: { transcript: string } }> }) => void;
        onerror: (e: { error?: string }) => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        onresult: (e: { results: ArrayLike<{ isFinal?: boolean; 0: { transcript: string } }> }) => void;
        onerror: (e: { error?: string }) => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (SR) {
      try {
        const sr = new SR();
        const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
        sr.lang = lang === 'ar' ? 'ar-EG' : 'en-US';
        sr.interimResults = true;
        // On Android/iOS Chrome, continuous=true causes cumulative duplicate transcripts
        // inside event.results; single-utterance mode + deduping fixes repetition cleanly.
        sr.continuous = !isMobile;
        const baseInput = input.trim();
        let fellBack = false;
        speechRecRef.current = sr;
        setRecording(true);
        const mergeUniqueTranscript = (acc: string, chunk: string): string => {
          const a = acc.trim();
          const b = chunk.trim();
          if (!b) return a;
          if (!a) return b;
          if (b.startsWith(a)) return b;
          if (a.endsWith(b)) return a;
          const aWords = a.split(/\s+/);
          const bWords = b.split(/\s+/);
          const maxOverlap = Math.min(aWords.length, bWords.length);
          for (let len = maxOverlap; len > 0; len--) {
            const tail = aWords.slice(-len).join(' ').toLowerCase();
            const head = bWords.slice(0, len).join(' ').toLowerCase();
            if (tail === head) {
              return [...aWords, ...bWords.slice(len)].join(' ');
            }
          }
          return `${a} ${b}`;
        };
        sr.onresult = (ev) => {
          if (speechRecRef.current !== sr) return;
          let finalText = '';
          let interimText = '';
          for (let i = 0; i < ev.results.length; i++) {
            const res = ev.results[i];
            const text = (res?.[0]?.transcript || '').trim();
            if (!text) continue;
            if (res.isFinal) {
              finalText = mergeUniqueTranscript(finalText, text);
            } else {
              interimText = text;
            }
          }
          const combined = mergeUniqueTranscript(finalText, interimText).trim();
          if (!combined) return;
          setInput(baseInput ? `${baseInput} ${combined}`.trim() : combined);
        };
        sr.onerror = (ev) => {
          speechRecRef.current = null;
          setRecording(false);
          if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
            setVoiceError(lang === 'ar' ? 'يرجى السماح بإذن المايك من المتصفح' : 'Please allow microphone permission');
          } else if (ev.error !== 'aborted' && !fellBack) {
            fellBack = true;
            void startMediaRecorderStt();
          }
        };
        sr.onend = () => {
          speechRecRef.current = null;
          setRecording(false);
        };
        sr.start();
        return;
      } catch {
        speechRecRef.current = null;
        setRecording(false);
      }
    }

    await startMediaRecorderStt();
  };

  const navigateInSite = (hash: string) => {
    navigateRoute(hash);
    if (isExpanded) onClose();
  };

  const handleClickItem = (item: CoachItemInfo) => {
    const targetGame = game === 'lol-pc' ? 'lol-pc' : 'wild-rift';
    navigateInSite(`/items/${targetGame}/${encodeURIComponent(item.name)}`);
  };

  useEffect(() => {
    try {
      setThreads((prev) => {
        const idx = prev.findIndex((t) => t.id === activeThreadId);
        let next: CoachThread[];
        if (messages.length === 0) {
          next = idx >= 0 ? prev.filter((t) => t.id !== activeThreadId) : prev;
        } else {
          const updatedThread: CoachThread = {
            id: activeThreadId,
            title: makeThreadTitle(messages, lang === 'ar' ? 'محادثة جديدة' : 'New chat'),
            game,
            messages: messages.slice(-40),
            ...(activeMatchAnalysis ? { matchAnalysis: activeMatchAnalysis } : {}),
            ...(activeMatchNote ? { matchNote: activeMatchNote } : {}),
            updatedAt: Date.now(),
          };
          next = [updatedThread, ...prev.filter((t) => t.id !== activeThreadId)].slice(0, 25);
        }
        if (next.length === 0) {
          localStorage.removeItem(COACH_THREADS_KEY);
        } else {
          localStorage.setItem(COACH_THREADS_KEY, JSON.stringify(next));
        }
        window.dispatchEvent(new Event('horus:cloud-sync-needed'));
        return next;
      });
    } catch {
      // Ignore storage quota errors
    }
  }, [messages, activeThreadId, game, lang, activeMatchAnalysis, activeMatchNote]);

  const startNewChat = () => {
    setActiveThreadId(`t-${Date.now()}`);
    setMessages([]);
    setActiveMatchAnalysis(null);
    setActiveMatchNote('');
    setViewingAnalysis(null);
    setPanelMode('chat');
    if (!isExpanded) setShowHistory(false);
  };

  const selectThread = (thread: CoachThread) => {
    setActiveThreadId(thread.id);
    setMessages(thread.messages);
    setActiveMatchAnalysis(thread.matchAnalysis || null);
    setActiveMatchNote(thread.matchNote || '');
    setViewingAnalysis(null);
    setPanelMode('chat');
    setGame(thread.game || defaultGame);
    setShowHistory(false);
  };

  const deleteThread = (threadId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const remaining = threads.filter((t) => t.id !== threadId);
    setThreads(remaining);
    try {
      if (remaining.length === 0) {
        localStorage.removeItem(COACH_THREADS_KEY);
        localStorage.removeItem(COACH_LEGACY_KEY);
      } else {
        localStorage.setItem(COACH_THREADS_KEY, JSON.stringify(remaining));
      }
      window.dispatchEvent(new Event('horus:cloud-sync-needed'));
    } catch {
      // ignore
    }
    if (threadId === activeThreadId) {
      if (remaining[0]) {
        setActiveThreadId(remaining[0].id);
        setMessages(remaining[0].messages);
        setActiveMatchAnalysis(remaining[0].matchAnalysis || null);
        setActiveMatchNote(remaining[0].matchNote || '');
        setGame(remaining[0].game || defaultGame);
      } else {
        setActiveThreadId(`t-${Date.now()}`);
        setMessages([]);
        setActiveMatchAnalysis(null);
        setActiveMatchNote('');
      }
    }
  };

  useEffect(() => {
    setGame(defaultGame);
  }, [defaultGame]);

  useEffect(() => {
    if (!open || matchesSnapshot) return;
    fetchBootstrapSlice<{
      ok?: boolean;
      live?: CoachMatchesSnapshot['live'];
      upcoming?: CoachMatchesSnapshot['upcoming'];
      results?: CoachMatchesSnapshot['results'];
    }>('matches', '/api/esports-matches', 90 * 1000, 4000).then((j) => {
      if (j && j.ok) {
        setMatchesSnapshot({
          live: Array.isArray(j.live) ? j.live : [],
          upcoming: Array.isArray(j.upcoming) ? j.upcoming : [],
          results: Array.isArray(j.results) ? j.results : [],
        });
      }
    });
  }, [open, matchesSnapshot]);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [open, messages, loading]);



  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    if (recording) {
      if (speechRecRef.current) {
        const sr = speechRecRef.current;
        speechRecRef.current = null;
        if (sr.abort) sr.abort();
        else sr.stop();
      }
      if (mediaRecRef.current && mediaRecRef.current.state === 'recording') {
        discardRecRef.current = true;
        mediaRecRef.current.stop();
      }
      setRecording(false);
    }

    const userMsg: CoachMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    learnFromUserMessage(text);

    try {
      const historyText = messages.slice(-4).map((m) => m.content).join(' ');
      let activeMatches = matchesSnapshot;
      if (
        !activeMatches &&
        /match|live|score|schedule|result|upcoming|past|played|won|مبارا|ماتش|مباشر|لايف|قادم|نتيج|نتائج|اتلعب|هتتلعب|فاز|بطول|فرق|تيم/i.test(text)
      ) {
        const j = await fetchBootstrapSlice<{
          ok?: boolean;
          live?: CoachMatchesSnapshot['live'];
          upcoming?: CoachMatchesSnapshot['upcoming'];
          results?: CoachMatchesSnapshot['results'];
        }>('matches', '/api/esports-matches', 90 * 1000, 3000);
        if (j && j.ok) {
          activeMatches = {
            live: Array.isArray(j.live) ? j.live : [],
            upcoming: Array.isArray(j.upcoming) ? j.upcoming : [],
            results: Array.isArray(j.results) ? j.results : [],
          };
          setMatchesSnapshot(activeMatches);
        }
      }
      let liveStreamStatus = '';
      if (/(live|stream|لايف|مباشر|بث|ستريم|فاتح|شغال|طالع|اوفلاين|أوفلاين|offline)/i.test(text)) {
        const matched = findMatchedCreators(`${text} ${historyText}`);
        let twMap = liveTwitchMap || {};
        let kMap = liveKickMap || {};
        const ytMap = liveYoutubeMap || {};

        if (Object.keys(twMap).length === 0) {
          try {
            const targetCreators = matched.length > 0 ? matched : INITIAL_CREATORS.filter((c) => c.kind !== 'team');
            const twSlugs = targetCreators
              .flatMap((c) =>
                c.platforms
                  .filter((p) => p.platform === 'Twitch')
                  .map((p) => p.url.split('twitch.tv/')[1]?.split(/[/?#]/)[0]?.toLowerCase() || '')
              )
              .filter(Boolean);
            const kickSlugs = targetCreators
              .flatMap((c) =>
                c.platforms
                  .filter((p) => p.platform === 'Kick')
                  .map((p) => p.url.split('kick.com/')[1]?.split(/[/?#]/)[0]?.toLowerCase() || '')
              )
              .filter(Boolean);
            const [fetchedTw, fetchedKick] = await Promise.all([
              twSlugs.length > 0 ? fetchTwitchOpenLiveStreams(twSlugs) : Promise.resolve({}),
              kickSlugs.length > 0 && Object.keys(kMap).length === 0 ? fetchKickLiveStreams(kickSlugs) : Promise.resolve(kMap),
            ]);
            twMap = fetchedTw;
            kMap = fetchedKick;
          } catch {
            // Ignore live check timeout
          }
        }
        liveStreamStatus = buildLiveCreatorsSummary(twMap, kMap, ytMap, matched);
      }
      // Wild Rift numbers must match the champion pages, which read live
      // bootstrap championStats. Fetch the same slice; on failure the
      // context carries no WR numbers and the coach refuses the figure.
      let wrLiveStats: Record<string, CoachWrLiveStat> | null = null;
      if (game !== 'lol-pc' && game !== 'valorant') {
        try {
          const statsRes = await fetchBootstrapSlice<{
            ok?: boolean;
            stats?: Record<string, CoachWrLiveStat>;
          }>('championStats', '/api/champion-stats', 15 * 60 * 1000, 3000);
          if (statsRes?.ok && statsRes.stats) wrLiveStats = statsRes.stats;
        } catch {
          wrLiveStats = null;
        }
      }
      const baseContext = buildCoachContext(text, game, lang, activeMatches, historyText, liveStreamStatus, wrLiveStats);
      const profileLine = getPlayerProfileLine({ includeMains: messages.length > 0 });
      const currentPageLine = `[USER CURRENT PAGE]: path="${window.location.pathname}" title="${document.title}"`;
      let analyzedMatchBlock = '';
      const threadMatches = messages.filter((m) => Boolean(m.matchAnalysis)).slice(-3);
      if (threadMatches.length > 0) {
        analyzedMatchBlock = threadMatches
          .map(
            (m, i) =>
              `[MATCH #${i + 1} IN THIS CHAT THREAD]:\n${JSON.stringify(m.matchAnalysis)}${
                m.matchNote ? `\nPlayer note: ${m.matchNote}` : ''
              }`
          )
          .join('\n\n');
        analyzedMatchBlock = `[ALL ANALYZED MATCH SCREENSHOTS IN THIS CHAT THREAD — COMPARE OR REFERENCE ANY OF THEM WHEN ASKED]:\n${analyzedMatchBlock}`;
      } else if (activeMatchAnalysis) {
        analyzedMatchBlock = `[ANALYZED MATCH SCREENSHOT IN THIS CHAT THREAD]:\n${JSON.stringify(activeMatchAnalysis)}${activeMatchNote ? `\nPlayer note: ${activeMatchNote}` : ''}`;
      }
      const context = [currentPageLine, profileLine, analyzedMatchBlock, baseContext].filter(Boolean).join('\n');
      const res = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          message: text,
          game,
          lang,
          context,
          history: messages.slice(-8).map((m) => ({ role: m.role, content: m.content })),
        }),
        // Generous enough for the provider fallback chain, which now keeps
        // itself under a 20s server-side budget.
        signal: AbortSignal.timeout(25000),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        reply?: string;
      };
      const rawReplyText = json.reply?.trim() ||
        (lang === 'ar'
          ? 'سوبك مشغول ثانية، جرب تسأل تاني يا بطل!'
          : 'Sobek is catching a breath — try asking again!');
      const replyText = lang === 'ar'
        ? rawReplyText.replace(/[\u2E80-\u2EFF\u2F00-\u2FDF\u3040-\u30FF\u3100-\u312F\u3130-\u318F\u31A0-\u31BF\u31F0-\u31FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF]/g, '').replace(/[ \t]{2,}/g, ' ').trim()
        : rawReplyText;
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: replyText,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content:
            lang === 'ar'
              ? 'في مشكلة بسيطة في الاتصال، جرب تاني بعد ثانية.'
              : 'Quick connection hiccup — please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open || !isExpanded) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open, isExpanded]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showHistory) setShowHistory(false);
      else onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, showHistory, onClose]);

  if (!open) return null;

  return (
    <div
      role={isExpanded ? 'region' : 'dialog'}
      aria-modal={isExpanded ? undefined : false}
      aria-label={lang === 'ar' ? 'سوبك — كوتش الألعاب' : 'Sobek — Mini AI Coach'}
      onWheel={(e) => {
        e.stopPropagation();
        const el = scrollRef.current;
        if (el && !el.contains(e.target as Node)) {
          el.scrollTop += e.deltaY;
        }
      }}
      className={
        isExpanded
          ? 'fixed inset-x-0 bottom-0 top-[57px] z-[48] flex flex-col overflow-hidden overscroll-contain'
          : `animate-horus-popup fixed ${
              audioPlayerOpen
                ? 'bottom-[208px] lg:bottom-[144px] h-[min(450px,calc(100dvh-276px))] lg:h-[min(460px,calc(100dvh-208px))]'
                : 'bottom-[138px] lg:bottom-[76px] h-[min(450px,calc(100dvh-210px))] lg:h-[min(460px,calc(100dvh-140px))]'
            } ${dockSide === 'left' ? 'left-4' : 'right-4'} z-50 w-[calc(100vw-32px)] max-w-[340px] flex flex-col rounded-xl border shadow-2xl overscroll-contain`
      }
      style={{
        backgroundColor: isExpanded ? '#0d0d0d' : 'var(--bg-base)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--text-primary)',
        overscrollBehavior: 'contain',
        ...(isExpanded
          ? {}
          : {
              transformOrigin:
                dockSide === 'left' ? '24px calc(100% + 12px)' : 'calc(100% - 24px) calc(100% + 12px)',
              boxShadow: '0 18px 48px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(217, 168, 78, 0.14)',
            }),
      }}
    >
      {!isExpanded && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -bottom-[7px] ${dockSide === 'left' ? 'left-[17px]' : 'right-[17px]'} w-3.5 h-3.5 rotate-45 border-b border-r`}
          style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}
        />
      )}
      {/* Single Clean Top Toolbar (replaces stacked double bar on desktop) */}
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        className="relative z-10 px-3 sm:px-4 h-12 border-b flex items-center justify-between gap-2 shrink-0 overflow-x-auto no-scrollbar"
        style={{ borderColor: 'rgba(255,255,255,0.07)', backgroundColor: isExpanded ? '#0d0d0d' : '#0a0a0a' }}
      >
        <div className="flex items-center gap-2 min-w-0 shrink-0">
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            title={lang === 'ar' ? 'سجل المحادثات' : 'Chat History'}
            className={isExpanded ? 'h-8 px-2.5 rounded-lg hover:bg-white/[0.06] cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold transition-colors' : 'h-8 w-8 rounded-lg hover:bg-white/[0.06] cursor-pointer flex items-center justify-center'}
            style={{
              color: showHistory ? '#ffffff' : 'var(--text-secondary)',
              backgroundColor: showHistory ? 'rgba(255,255,255,0.08)' : 'transparent',
            }}
          >
            <History className="w-4 h-4" />
            {isExpanded && <span className="hidden md:inline">{lang === 'ar' ? 'السجل' : 'History'}</span>}
          </button>

          <div className="flex items-center gap-1.5 min-w-0">
            <img
              src={BRAND_MARK}
              alt={lang === 'ar' ? 'سوبك' : 'Sobek'}
              width={20}
              height={20}
              className="w-5 h-5 object-contain shrink-0"
            />
            <span className="font-display font-black text-sm truncate" style={{ color: 'var(--text-primary)' }}>
              {lang === 'ar' ? 'سوبك AI' : 'Sobek AI'}
            </span>
            <span
              dir="ltr"
              className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider shrink-0 border"
              style={{
                color: 'var(--brand-gold)',
                borderColor: 'rgba(205,174,110,0.45)',
                backgroundColor: 'rgba(205,174,110,0.12)',
              }}
            >
              BETA
            </span>
          </div>

          {isExpanded && panelMode === 'analyze' && (
            <button
              type="button"
              onClick={() => {
                setViewingAnalysis(null);
                setPanelMode('chat');
              }}
              className="h-8 px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 hover:bg-white/[0.08]"
              style={{ color: 'var(--text-primary)', backgroundColor: 'rgba(255,255,255,0.06)' }}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'رجوع للشات' : 'Back to chat'}</span>
            </button>
          )}

          {isExpanded && panelMode !== 'analyze' && (
            <div className="hidden sm:flex items-center gap-1 bg-white/[0.04] p-0.5 rounded-lg border border-white/[0.06] shrink-0">
              {(
                [
                  { id: 'all', ar: 'الكل', en: 'All', color: '#e5e7eb' },
                  { id: 'wild-rift', ar: 'Wild Rift', en: 'Wild Rift', color: '#14d8c4' },
                  { id: 'lol-pc', ar: 'LoL PC', en: 'LoL PC', color: '#d9a84e' },
                  { id: 'valorant', ar: 'VALORANT', en: 'VALORANT', color: '#ff4655' },
                ] as const
              ).map((g) => {
                const active = game === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGame(g.id)}
                    className="px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors"
                    style={{
                      backgroundColor: active ? 'rgba(255,255,255,0.1)' : 'transparent',
                      color: active ? g.color : 'var(--text-secondary)',
                    }}
                  >
                    {lang === 'ar' ? g.ar : g.en}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {(!isExpanded || !showHistory) && (
            <button
              type="button"
              onClick={startNewChat}
              title={lang === 'ar' ? 'محادثة جديدة' : 'New chat'}
              className={isExpanded ? 'h-8 px-2.5 rounded-lg hover:bg-white/[0.06] cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold border border-white/[0.08]' : 'h-8 w-8 rounded-lg hover:bg-white/[0.06] cursor-pointer flex items-center justify-center'}
              style={{ color: 'var(--text-primary)' }}
            >
              <Plus className="w-3.5 h-3.5" />
              {isExpanded && <span className="hidden sm:inline">{lang === 'ar' ? 'جديد' : 'New'}</span>}
            </button>
          )}
          {!isExpanded && (
            <button
              type="button"
              onClick={toggleExpanded}
              title={lang === 'ar' ? 'فتح كصفحة كاملة' : 'Open full page'}
              className="h-8 w-8 rounded-lg hover:bg-white/[0.06] cursor-pointer flex items-center justify-center"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={isExpanded ? (lang === 'ar' ? 'رجوع للموقع' : 'Back to site') : (lang === 'ar' ? 'إغلاق' : 'Close')}
            className={isExpanded ? 'h-10 px-3 rounded-lg hover:bg-white/[0.06] cursor-pointer inline-flex items-center gap-1 text-xs font-semibold' : 'h-10 w-10 rounded-lg hover:bg-white/[0.06] cursor-pointer flex items-center justify-center'}
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="w-4 h-4" />
            {isExpanded && <span className="hidden sm:inline">{lang === 'ar' ? 'إغلاق' : 'Close'}</span>}
          </button>
        </div>
      </div>

      {/* Mobile-only compact game pills when full page */}
      {isExpanded && panelMode !== 'analyze' && (
        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="sm:hidden px-3 py-1.5 flex items-center gap-1.5 border-b shrink-0 overflow-x-auto no-scrollbar"
          style={{ borderColor: 'rgba(255,255,255,0.06)', backgroundColor: '#0d0d0d' }}
        >
          {(
            [
              { id: 'all', ar: 'الكل', en: 'All', color: '#e5e7eb' },
              { id: 'wild-rift', ar: 'Wild Rift', en: 'Wild Rift', color: '#14d8c4' },
              { id: 'lol-pc', ar: 'LoL PC', en: 'LoL PC', color: '#d9a84e' },
              { id: 'valorant', ar: 'VALORANT', en: 'VALORANT', color: '#ff4655' },
            ] as const
          ).map((g) => {
            const active = game === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setGame(g.id)}
                className="px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'rgba(255,255,255,0.1)' : 'transparent',
                  color: active ? g.color : 'var(--text-secondary)',
                }}
              >
                {lang === 'ar' ? g.ar : g.en}
              </button>
            );
          })}
        </div>
      )}

      {isExpanded && panelMode === 'analyze' ? (
        <MatchAnalyzerPanel
          key={`analyzer-${activeThreadId}-${analyzerKey}`}
          lang={lang}
          game={game}
          initialAnalysis={viewingAnalysis}
          initialPreviewUrl={viewingPreviewUrl}
          onAnalyzeAnother={() => {
            setViewingAnalysis(null);
            setViewingPreviewUrl(null);
            setAnalyzerKey((k) => k + 1);
          }}
          onAnalysisSaved={(result, noteText, savedPreviewUrl) => {
            setActiveMatchAnalysis(result);
            setActiveMatchNote(noteText);
            setViewingAnalysis(result);
            if (savedPreviewUrl) setViewingPreviewUrl(savedPreviewUrl);
            const summaryLine =
              result.summary?.trim() ||
              (lang === 'ar'
                ? 'تم تحليل صورة الماتش وحفظ البيانات بالكامل داخل المحادثة.'
                : 'Match screenshot analyzed and saved to this conversation.');
            setMessages((prev) => [
              ...prev,
              {
                id: `u-match-${Date.now()}`,
                role: 'user',
                content:
                  noteText.trim() ||
                  (lang === 'ar' ? 'حلّل صورة الماتش دي' : 'Analyze this match screenshot'),
              },
              {
                id: `a-match-${Date.now() + 1}`,
                role: 'assistant',
                content: summaryLine,
                matchAnalysis: result,
                matchNote: noteText,
                ...(savedPreviewUrl ? { matchPreviewUrl: savedPreviewUrl } : {}),
              },
            ]);
          }}
          onAskInChat={(summaryPrompt) => {
            setViewingAnalysis(null);
            setPanelMode('chat');
            setInput(summaryPrompt);
          }}
        />
      ) : (
      <>
      {/* Main Body: RTL-aware ChatGPT Sidebar + Chat Column */}
      <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="relative flex-1 min-h-0 flex overflow-hidden">
        {showHistory && (
          <aside
            className={
              isExpanded
                ? 'flex w-72 flex-col border-e shrink-0 overflow-hidden'
                : 'absolute inset-y-0 start-0 z-20 flex w-64 max-w-[84%] flex-col border-e shadow-2xl overflow-hidden'
            }
            style={{
              backgroundColor: '#141414',
              borderColor: 'rgba(255,255,255,0.08)',
            }}
          >
            <div className="p-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
              <button
                type="button"
                onClick={startNewChat}
                className="w-full h-10 px-3.5 rounded-xl border border-white/[0.1] bg-white/[0.04] hover:bg-white/[0.08] text-[13px] font-bold flex items-center justify-between cursor-pointer transition-colors"
                style={{ color: 'var(--text-primary)' }}
              >
                <span className="inline-flex items-center gap-2">
                  <Plus className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
                  <span>{lang === 'ar' ? 'محادثة جديدة' : 'New chat'}</span>
                </span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
              {threads.length === 0 ? (
                <div className="text-xs p-4 text-center" style={{ color: 'var(--text-secondary)' }}>
                  {lang === 'ar' ? 'مفيش محادثات محفوظة لسه.' : 'No saved chats yet.'}
                </div>
              ) : (
                threads.map((t) => {
                  const active = t.id === activeThreadId;
                  return (
                    <div
                      key={t.id}
                      onClick={() => selectThread(t)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') selectThread(t);
                      }}
                      className="group px-3 py-2.5 rounded-xl flex items-center justify-between gap-2.5 cursor-pointer transition-colors hover:bg-white/[0.06]"
                      style={{
                        backgroundColor: active ? 'rgba(255,255,255,0.09)' : 'transparent',
                      }}
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="text-[13px] font-semibold truncate flex items-center gap-1.5" style={{ color: active ? '#ffffff' : '#d4d4d8' }}>
                          {t.matchAnalysis && <ImagePlus className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--brand-gold)' }} />}
                          <span className="truncate">{t.title}</span>
                        </div>
                        <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                          {t.messages.length} {lang === 'ar' ? 'رسائل' : 'messages'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => deleteThread(t.id, e)}
                        title={lang === 'ar' ? 'حذف' : 'Delete'}
                        className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-white/10 cursor-pointer shrink-0 transition-opacity"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        )}

        {/* Chat Column: Messages + Composer strictly scoped away from History Sidebar */}
        <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        {/* Messages */}
        <div
          ref={scrollRef}
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="flex-1 min-w-0 overflow-y-auto overscroll-y-contain touch-pan-y px-3 sm:px-5 py-4"
          style={{ overscrollBehavior: 'contain' }}
        >
        <div className={isExpanded ? 'max-w-3xl w-full mx-auto h-full flex flex-col gap-3.5' : 'h-full flex flex-col gap-2.5'}>
        {messages.length === 0 ? (
          <div className={`flex flex-col items-center justify-center text-center my-auto ${isExpanded ? 'py-10 gap-5' : 'py-4 gap-3.5'}`}>
            <div className="flex flex-col items-center gap-2">
              <img
                src={BRAND_MARK}
                alt={lang === 'ar' ? 'سوبك' : 'Sobek'}
                width={isExpanded ? 44 : 34}
                height={isExpanded ? 44 : 34}
                className={isExpanded ? 'w-11 h-11 object-contain' : 'w-[34px] h-[34px] object-contain'}
              />
              <h2 className={isExpanded ? 'text-lg sm:text-xl font-black' : 'text-sm font-black'} style={{ color: 'var(--text-primary)' }}>
                {lang === 'ar' ? 'أهلاً، تحب نراجع إيه النهارده؟' : 'What should we review today?'}
              </h2>
              <p className={isExpanded ? 'text-xs max-w-md leading-relaxed' : 'text-[11px] leading-relaxed'} style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar'
                  ? 'اسألني في أي بطل أو بيلد أو كاونتر، أو اضغط أيقونة الصورة بالأسفل لتحليل ماتش كامل.'
                  : 'Ask about any champion, build, or counter — or tap the image icon below to analyze a match.'}
              </p>
            </div>
            <div className={isExpanded ? 'grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-xl' : 'flex flex-col gap-1.5 w-full'}>
              {QUICK_PROMPTS[game].map((qp, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => sendMessage(lang === 'ar' ? qp.ar : qp.en)}
                  className={
                    isExpanded
                      ? 'px-3.5 py-2.5 rounded-lg border text-xs font-semibold text-start cursor-pointer transition-colors hover:bg-white/[0.05]'
                      : 'px-3 py-2 rounded-lg border text-[11px] font-semibold text-start cursor-pointer transition-colors hover:bg-white/[0.05]'
                  }
                  style={{
                    backgroundColor: '#141414',
                    borderColor: 'rgba(255,255,255,0.08)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {lang === 'ar' ? qp.ar : qp.en}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m) => {
            const msgDir = detectTextDir(m.content);
            return (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                dir={msgDir}
                className={
                  m.role === 'user'
                    ? isExpanded
                      ? 'max-w-[78%] rounded-2xl px-4 py-2.5 text-[14px] leading-relaxed break-words'
                      : 'max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-relaxed break-words'
                    : isExpanded
                    ? 'max-w-[96%] py-1 text-[14px] leading-[1.8] break-words'
                    : 'max-w-[94%] py-0.5 text-xs leading-relaxed break-words'
                }
                style={{
                  textAlign: msgDir === 'rtl' ? 'right' : 'left',
                  ...(m.role === 'user'
                    ? {
                        backgroundColor: '#262626',
                        color: '#f5f5f5',
                        fontWeight: 500,
                      }
                    : {
                        backgroundColor: 'transparent',
                        color: '#e5e5e5',
                      }),
                }}
              >
                {m.role === 'assistant'
                  ? renderFormattedText(
                      m.content,
                      handleClickItem,
                      (champ) => {
                        if (champ.route) {
                          navigateInSite(champ.route);
                          return;
                        }
                        const targetGame = game === 'wild-rift' ? 'wild-rift' : 'lol-pc';
                        navigateInSite(`/${targetGame}/all/${champ.id}`);
                      },
                      (creator) => {
                        navigateInSite(creator.route);
                      },
                      () => {
                        navigateInSite('/runes');
                      }
                    )
                  : m.content}
                {m.matchAnalysis && (
                  <div
                    className="mt-2.5 rounded-lg border p-2.5 space-y-2"
                    style={{
                      backgroundColor: 'rgba(217, 168, 78, 0.06)',
                      borderColor: 'rgba(217, 168, 78, 0.25)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-black" style={{ color: 'var(--brand-gold)' }}>
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>
                          {m.matchAnalysis.detectedGame || (lang === 'ar' ? 'تحليل ماتش' : 'Match Analysis')}
                          {m.matchAnalysis.screenType ? ` • ${m.matchAnalysis.screenType}` : ''}
                        </span>
                      </span>
                      {m.matchAnalysis.mvpPlayer && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/[0.06]" style={{ color: 'var(--text-primary)' }}>
                          MVP: {m.matchAnalysis.mvpPlayer}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setViewingAnalysis(m.matchAnalysis || null);
                        setViewingPreviewUrl(m.matchPreviewUrl || null);
                        setAnalyzerKey((k) => k + 1);
                        setPanelMode('analyze');
                        if (!isExpanded) toggleExpanded();
                      }}
                      className="h-7 px-2.5 rounded-md text-[11px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-opacity hover:opacity-90"
                      style={{ backgroundColor: 'var(--brand-gold)', color: 'var(--on-brand)' }}
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>{lang === 'ar' ? 'عرض التقرير كامل' : 'View full report'}</span>
                    </button>
                  </div>
                )}
                {m.role === 'assistant' && (
                  <div className="mt-1.5 flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(m.content);
                          setCopiedId(m.id);
                          setTimeout(() => setCopiedId((prev) => (prev === m.id ? null : prev)), 1600);
                        } catch {
                          // ignore clipboard errors
                        }
                      }}
                      aria-label={lang === 'ar' ? 'نسخ الإجابة' : 'Copy answer'}
                      title={lang === 'ar' ? 'نسخ' : 'Copy'}
                      className="p-1 rounded cursor-pointer transition-colors hover:bg-white/[0.08]"
                      style={{ color: copiedId === m.id ? '#34d399' : 'var(--text-secondary)' }}
                    >
                      {copiedId === m.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFeedbackMap((prev) => ({ ...prev, [m.id]: 'up' }));
                        recordCoachFeedback(true);
                      }}
                      aria-label={lang === 'ar' ? 'رد مفيد' : 'Helpful'}
                      className="p-1 rounded cursor-pointer transition-colors hover:bg-white/[0.08]"
                      style={{ color: feedbackMap[m.id] === 'up' ? '#34d399' : 'var(--text-secondary)' }}
                    >
                      <ThumbsUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFeedbackMap((prev) => ({ ...prev, [m.id]: 'down' }));
                        recordCoachFeedback(false);
                      }}
                      aria-label={lang === 'ar' ? 'يحتاج تحسين' : 'Needs improvement'}
                      className="p-1 rounded cursor-pointer transition-colors hover:bg-white/[0.08]"
                      style={{ color: feedbackMap[m.id] === 'down' ? '#f87171' : 'var(--text-secondary)' }}
                    >
                      <ThumbsDown className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>
            );
          })
        )}
        {loading && (
          <div className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            <Loader2 className="w-3.5 h-3.5 animate-spin" style={{ color: 'var(--brand-gold)' }} />
            <span>{lang === 'ar' ? 'سوبك بيفكر ويجهزلك الرد...' : 'Sobek is thinking...'}</span>
          </div>
        )}
        </div>
        </div>

      {/* Input */}
      {voiceError && (
        <div
          className="px-3 py-1 text-[11px] font-semibold border-t flex items-center justify-between gap-2"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'rgba(239, 68, 68, 0.12)', color: '#fca5a5' }}
        >
          <span>{voiceError}</span>
          <button
            type="button"
            onClick={() => setVoiceError(null)}
            aria-label={lang === 'ar' ? 'إغلاق' : 'Dismiss'}
            className="cursor-pointer opacity-75 hover:opacity-100 h-8 w-8 shrink-0 flex items-center justify-center text-base leading-none rounded-md"
          >
            ×
          </button>
        </div>
      )}
      <form
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className={isExpanded ? 'px-3 sm:px-5 pb-4 pt-3 shrink-0' : 'px-2.5 pb-2.5 pt-2 shrink-0'}
        style={{
          background: isExpanded
            ? 'linear-gradient(to top, #0d0d0d 72%, rgba(13,13,13,0))'
            : 'var(--bg-base)',
        }}
      >
        <div
          className={`${isExpanded ? 'max-w-3xl px-2.5 py-2' : 'px-2 py-1.5'} w-full mx-auto flex items-center gap-1.5 rounded-3xl border`}
          style={{ backgroundColor: '#1f1f1f', borderColor: 'rgba(255,255,255,0.1)' }}
        >
        <input
          type="text"
          dir={input.trim() ? detectTextDir(input) : lang === 'ar' ? 'rtl' : 'ltr'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label={lang === 'ar' ? 'اسأل سوبك' : 'Ask Sobek'}
          placeholder={
            recording
              ? lang === 'ar'
                ? 'بيسمعك سوبك... اضغط المايك للإيقاف'
                : 'Listening... tap mic to stop'
              : transcribing
              ? lang === 'ar'
                ? 'جاري تحويل الصوت...'
                : 'Transcribing voice...'
              : lang === 'ar'
              ? 'اسأل سوبك...'
              : 'Ask Sobek...'
          }
          className="flex-1 min-w-0 h-8 px-2.5 text-xs sm:text-sm outline-none bg-transparent"
          style={{
            color: 'var(--text-primary)',
          }}
        />
        <button
          type="button"
          onClick={() => {
            setViewingAnalysis(null);
            setViewingPreviewUrl(null);
            setAnalyzerKey((k) => k + 1);
            setPanelMode('analyze');
            if (!isExpanded) toggleExpanded();
          }}
          aria-label={lang === 'ar' ? 'تحليل ماتش بالصورة' : 'Analyze match screenshot'}
          title={
            lang === 'ar'
              ? isExpanded
                ? 'تحليل ماتش بالصورة'
                : 'فتح تحليل الصورة في الشات الكبير'
              : isExpanded
              ? 'Analyze match screenshot'
              : 'Open image analyzer in full chat'
          }
          className="h-8 w-8 rounded-full font-bold text-xs inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors hover:bg-white/[0.1]"
          style={{ color: 'var(--brand-gold)', backgroundColor: 'rgba(217, 168, 78, 0.1)' }}
        >
          <ImagePlus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={toggleVoiceRecord}
          disabled={loading || transcribing}
          aria-label={recording ? (lang === 'ar' ? 'إيقاف التسجيل' : 'Stop recording') : (lang === 'ar' ? 'اسأل بالصوت' : 'Voice input')}
          title={recording ? (lang === 'ar' ? 'إيقاف وإرسال' : 'Stop & send') : (lang === 'ar' ? 'اسأل بالصوت' : 'Voice input')}
          className={`h-8 w-8 rounded-full font-bold text-xs inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors disabled:opacity-45 ${
            recording ? 'animate-pulse' : 'hover:bg-white/[0.1]'
          }`}
          style={{
            backgroundColor: recording ? 'rgba(239, 68, 68, 0.2)' : 'transparent',
            color: recording ? '#f87171' : 'var(--text-secondary)',
          }}
        >
          {transcribing ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : recording ? (
            <Square className="w-3.5 h-3.5" />
          ) : (
            <Mic className="w-4 h-4" />
          )}
        </button>
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label={lang === 'ar' ? 'إرسال' : 'Send'}
          className="h-8 w-8 rounded-full font-extrabold text-xs inline-flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-35 transition-opacity"
          style={{ backgroundColor: 'var(--brand-gold)', color: 'var(--on-brand)' }}
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
      </form>
      <p className="px-3 pb-2 text-center text-[10px] opacity-60" style={{ color: 'var(--text-secondary)' }}>
        {lang === 'ar'
          ? 'نسخة تجريبية (بيتا) — الإجابات مولّدة بالذكاء الاصطناعي وقد تحتوي على أخطاء، راجع صفحة البطل للتفاصيل الدقيقة.'
          : 'Beta version — AI-generated answers may contain mistakes; verify details on the champion page.'}
      </p>
        </div>
      </div>
      </>
      )}
    </div>
  );
};
