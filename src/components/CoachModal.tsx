import { navigateRoute } from '../utils/navigation';
import { HIDE_LIVE_MATCHES } from '../utils/featureFlags';
import React, { useEffect, useRef, useState } from 'react';
import { History, Loader2, Maximize2, Mic, Minimize2, Plus, Send, Sparkles, Square, ThumbsDown, ThumbsUp, Trash2, X } from 'lucide-react';
import { BRAND_MARK } from './brandMark';
import type { Lang } from '../types';
import { INITIAL_CREATORS } from '../data/creatorsData';
import { fetchKickLiveStreams, fetchTwitchOpenLiveStreams, type LiveTwitchStreamInfo } from '../services/riotApi';
import {
  buildCoachContext,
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
}

interface CoachModalProps {
  open: boolean;
  onClose: () => void;
  expanded?: boolean;
  dockSide?: 'left' | 'right';
  onToggleExpand?: () => void;
  lang: Lang;
  defaultGame?: CoachGameScope;
  liveTwitchMap?: Record<string, LiveTwitchStreamInfo>;
  liveKickMap?: Record<string, LiveTwitchStreamInfo>;
  liveYoutubeMap?: Record<string, LiveTwitchStreamInfo>;
}

const QUICK_PROMPTS: Record<CoachGameScope, Array<{ ar: string; en: string }>> = {
  all: [
    { ar: 'كيف أحقق Carry في الرانك؟', en: 'How do I carry solo queue?' },
    { ar: 'تريكة وبيلد Yasuo', en: 'Yasuo pro tricks & build' },
    { ar: 'كيف أواجه التانكات؟', en: 'How do I counter tanks?' },
    { ar: 'تريكة Jump Peeking في فالورانت', en: 'VALORANT Jump Peeking trick' },
  ],
  'wild-rift': [
    { ar: 'تريكة وبيلد Lee Sin في وايلد ريفت', en: 'Wild Rift Lee Sin tricks & build' },
    { ar: 'أفضل الأدوات ضد التانكات', en: 'Best anti-tank items in Wild Rift' },
    { ar: 'كيف ألعب حول الـ Dragon والـ Baron؟', en: 'Playing around Dragon & Baron?' },
  ],
  'lol-pc': [
    { ar: 'تريكة وبيلد Zed في LoL PC', en: 'LoL PC Zed tricks & build' },
    { ar: 'كيف أتقن Wave Management؟', en: 'Wave management guide?' },
    { ar: 'تريكة Thresh و Lux', en: 'Thresh & Lux botlane tricks' },
  ],
  valorant: [
    { ar: 'قاعدة الـ Economy في فالورانت', en: 'VALORANT economy rules' },
    { ar: 'تريكة Deadzoning و Slicing the Pie', en: 'Deadzoning & Slicing the Pie' },
    { ar: 'أفضل Crosshairs للمحترفين', en: 'Best pro VALORANT crosshairs' },
  ],
};

const COACH_LEGACY_KEY = 'horus_coach_messages_v1';
const COACH_THREADS_KEY = 'horus_coach_threads_v1';

interface CoachThread {
  id: string;
  title: string;
  game: CoachGameScope;
  messages: CoachMessage[];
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
            backgroundColor: 'color-mix(in srgb, var(--brand-gold) 12%, transparent)',
            borderColor: 'color-mix(in srgb, var(--brand-gold) 35%, transparent)',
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

// No mixed 'all' scope: a conversation always belongs to one game. Legacy
// threads saved with 'all' open as Wild Rift, the first tab.
const concreteGame = (g: CoachGameScope | undefined): Exclude<CoachGameScope, 'all'> =>
  g === 'lol-pc' || g === 'valorant' ? g : 'wild-rift';

export const CoachModal: React.FC<CoachModalProps> = ({
  open,
  onClose,
  expanded,
  dockSide = 'right',
  onToggleExpand,
  lang,
  defaultGame = 'wild-rift',
  liveTwitchMap,
  liveKickMap,
  liveYoutubeMap,
}) => {
  const [game, setGame] = useState<CoachGameScope>(() => concreteGame(defaultGame));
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
  const [matchesSnapshot, setMatchesSnapshot] = useState<CoachMatchesSnapshot | null>(null);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, 'up' | 'down'>>({});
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
          setVoiceError(lang === 'ar' ? 'لم يتم التقاط صوت — حاول التحدث بوضوح أكبر' : 'No audio captured — try again');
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
          setVoiceError(lang === 'ar' ? 'تعذر فهم الصوت — حاول مرة أخرى' : 'Could not transcribe audio — try again');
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
        sr.lang = lang === 'ar' ? 'ar-EG' : 'en-US';
        sr.interimResults = true;
        sr.continuous = true;
        const baseInput = input.trim();
        let fellBack = false;
        speechRecRef.current = sr;
        setRecording(true);
        sr.onresult = (ev) => {
          if (speechRecRef.current !== sr) return;
          let spoken = '';
          for (let i = 0; i < ev.results.length; i++) {
            spoken += ev.results[i][0].transcript;
          }
          const cleanSpoken = spoken.trim();
          setInput(baseInput ? `${baseInput} ${cleanSpoken}`.trim() : cleanSpoken);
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
    // Route by the conversation's game. Valorant has no item encyclopedia,
    // so search for the name instead of landing in another game's items.
    if (game === 'valorant') {
      navigateInSite(`/search/${encodeURIComponent(item.name)}`);
      return;
    }
    navigateInSite(`/items/${game}/${encodeURIComponent(item.name)}`);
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
  }, [messages, activeThreadId, game, lang]);

  const startNewChat = () => {
    setActiveThreadId(`t-${Date.now()}`);
    setMessages([]);
    setShowHistory(false);
  };

  const selectThread = (thread: CoachThread) => {
    setActiveThreadId(thread.id);
    setMessages(thread.messages);
    setGame(concreteGame(thread.game || defaultGame));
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
        setGame(concreteGame(remaining[0].game || defaultGame));
      } else {
        setActiveThreadId(`t-${Date.now()}`);
        setMessages([]);
      }
    }
  };

  useEffect(() => {
    setGame(concreteGame(defaultGame));
  }, [defaultGame]);

  useEffect(() => {
    if (!open || matchesSnapshot) return;
    fetch('/api/esports-matches')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j && j.ok) {
          setMatchesSnapshot({
            live: HIDE_LIVE_MATCHES ? [] : Array.isArray(j.live) ? j.live : [],
            upcoming: Array.isArray(j.upcoming) ? j.upcoming : [],
            results: Array.isArray(j.results) ? j.results : [],
          });
        }
      })
      .catch(() => {});
  }, [open, matchesSnapshot]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);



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
        try {
          const mRes = await fetch('/api/esports-matches', { signal: AbortSignal.timeout(3000) });
          if (mRes.ok) {
            const j = (await mRes.json()) as {
              ok?: boolean;
              live?: CoachMatchesSnapshot['live'];
              upcoming?: CoachMatchesSnapshot['upcoming'];
              results?: CoachMatchesSnapshot['results'];
            };
            if (j && j.ok) {
              activeMatches = {
                live: HIDE_LIVE_MATCHES ? [] : Array.isArray(j.live) ? j.live : [],
                upcoming: Array.isArray(j.upcoming) ? j.upcoming : [],
                results: Array.isArray(j.results) ? j.results : [],
              };
              setMatchesSnapshot(activeMatches);
            }
          }
        } catch {
          // ignore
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
      const baseContext = buildCoachContext(text, game, lang, activeMatches, historyText, liveStreamStatus);
      const profileLine = getPlayerProfileLine();
      const currentPageLine = `[USER CURRENT PAGE]: path="${window.location.pathname}" title="${document.title}"`;
      const context = [currentPageLine, profileLine, baseContext].filter(Boolean).join('\n');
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
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        reply?: string;
      } | null;
      if (!res.ok || !json || json.ok === false) {
        throw new Error(`coach reply failed: ${res.status}`);
      }
      const rawReplyText = json.reply?.trim() ||
        (lang === 'ar'
          ? 'حورس مشغول الآن، حاول السؤال مرة أخرى.'
          : 'Horus is catching a breath — try asking again!');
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
              ? 'حدثت مشكلة بسيطة في الاتصال، حاول مرة أخرى بعد ثانية.'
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

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal={isExpanded}
      aria-label={lang === 'ar' ? 'حورس — كوتش الألعاب' : 'Horus — Mini AI Coach'}
      onWheel={(e) => {
        e.stopPropagation();
        const el = scrollRef.current;
        if (el && !el.contains(e.target as Node)) {
          el.scrollTop += e.deltaY;
        }
      }}
      className={
        isExpanded
          ? 'fixed inset-2 sm:inset-5 lg:inset-8 z-50 flex flex-col overflow-hidden rounded-lg border shadow-2xl overscroll-contain'
          : `fixed bottom-[86px] lg:bottom-[76px] ${dockSide === 'left' ? 'left-3 sm:left-4' : 'right-3 sm:right-4'} z-50 w-[calc(100vw-24px)] sm:w-[370px] h-[440px] max-h-[65vh] lg:max-h-[72vh] flex flex-col rounded-lg border shadow-2xl overscroll-contain`
      }
      style={{
        backgroundColor: 'var(--bg-base)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--text-primary)',
        overscrollBehavior: 'contain',
      }}
    >
      {!isExpanded && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -bottom-2 ${dockSide === 'left' ? 'left-5' : 'right-5'} w-3.5 h-3.5 rotate-45 border-b border-e`}
          style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}
        />
      )}
      {/* Compact Header */}
      <div
        className="px-3.5 py-2.5 border-b flex items-center justify-between gap-2 shrink-0"
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <img
            src={BRAND_MARK}
            alt={lang === 'ar' ? 'حورس' : 'Horus'}
            width={24}
            height={24}
            className="w-6 h-6 rounded-md object-contain shrink-0"
          />
          <div className="min-w-0">
            <div className="font-display font-black text-xs sm:text-sm flex items-center gap-1.5">
              <span>{lang === 'ar' ? 'حورس' : 'Horus'}</span>
              <span
                className="px-1.5 py-0.5 rounded text-[9px] font-bold"
                style={{ backgroundColor: 'color-mix(in srgb, var(--brand-gold) 16%, transparent)', color: 'var(--brand-gold)' }}
              >
                {lang === 'ar' ? 'كوتش الألعاب' : 'Coach'}
              </span>
              <Sparkles className="w-3 h-3 shrink-0" style={{ color: 'var(--accent-blue)' }} />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            title={lang === 'ar' ? 'سجل المحادثات' : 'Chat History'}
            className="p-1.5 rounded-md hover:bg-white/[0.06] cursor-pointer"
            style={{
              color: showHistory ? 'var(--brand-gold)' : 'var(--text-secondary)',
              backgroundColor: showHistory ? 'color-mix(in srgb, var(--brand-gold) 14%, transparent)' : 'transparent',
            }}
          >
            <History className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={startNewChat}
            title={lang === 'ar' ? 'محادثة جديدة' : 'New chat'}
            className="p-1.5 rounded-md hover:bg-white/[0.06] cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={toggleExpanded}
            title={isExpanded ? (lang === 'ar' ? 'تصغير النافذة' : 'Compact view') : (lang === 'ar' ? 'فتح الشات كامل' : 'Full chat view')}
            className="p-1.5 rounded-md hover:bg-white/[0.06] cursor-pointer"
            style={{ color: isExpanded ? 'var(--brand-gold)' : 'var(--text-secondary)' }}
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
            className="p-1.5 rounded-md hover:bg-white/[0.06] cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Compact Game Tabs */}
      <div
        className="px-3 flex items-center gap-3.5 border-b shrink-0 overflow-x-auto no-scrollbar"
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
      >
        {(
          [
            { id: 'wild-rift', ar: 'وايلد ريفت', en: 'Wild Rift', color: 'var(--game-wr)' },
            { id: 'lol-pc', ar: 'LoL PC', en: 'LoL PC', color: 'var(--game-lol)' },
            { id: 'valorant', ar: 'فالورانت', en: 'VALORANT', color: 'var(--game-val)' },
          ] as const
        ).map((g) => {
          const active = game === g.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setGame(g.id)}
              className="py-1.5 min-h-11 inline-flex items-center text-[11px] font-extrabold whitespace-nowrap cursor-pointer border-b-2 transition-colors"
              style={{
                borderColor: active ? g.color : 'transparent',
                color: active ? g.color : 'var(--text-secondary)',
              }}
            >
              {lang === 'ar' ? g.ar : g.en}
            </button>
          );
        })}
      </div>

      {/* Main Body: Left History Sidebar (pushes content, never overlays) + Chat Area */}
      <div dir="ltr" className="flex-1 min-h-0 flex overflow-hidden">
        {(showHistory || isExpanded) && (
          <aside
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            className={`${
              showHistory
                ? isExpanded
                  ? 'flex w-52 sm:w-64'
                  : 'flex w-44 sm:w-48'
                : 'hidden md:flex md:w-64'
            } flex-col border-r shrink-0 overflow-hidden transition-all duration-200`}
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="p-2.5 border-b flex items-center justify-between gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
              <span className="text-[11px] font-extrabold" style={{ color: 'var(--brand-gold)' }}>
                {lang === 'ar' ? 'سجل المحادثات (على جهازك)' : 'Local Chat History'}
              </span>
              <button
                type="button"
                onClick={startNewChat}
                className="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-extrabold cursor-pointer hover:opacity-85"
                style={{ backgroundColor: 'color-mix(in srgb, var(--brand-gold) 16%, transparent)', color: 'var(--brand-gold)' }}
              >
                <Plus className="w-3 h-3" />
                <span>{lang === 'ar' ? 'جديد' : 'New'}</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {threads.length === 0 ? (
                <div className="text-[11px] p-2 text-center" style={{ color: 'var(--text-secondary)' }}>
                  {lang === 'ar' ? 'لا توجد محادثات محفوظة بعد.' : 'No saved chats yet.'}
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
                      className="group px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 cursor-pointer transition-colors hover:bg-white/[0.06]"
                      style={{
                        backgroundColor: active ? 'color-mix(in srgb, var(--brand-gold) 14%, transparent)' : 'transparent',
                        borderInlineStart: active ? '2px solid var(--brand-gold)' : '2px solid transparent',
                      }}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold truncate" title={t.title} style={{ color: active ? 'var(--brand-gold)' : 'var(--text-primary)' }}>
                          {t.title}
                        </div>
                        <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                          {t.messages.length} {lang === 'ar' ? 'رسائل' : 'msgs'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => deleteThread(t.id, e)}
                        title={lang === 'ar' ? 'حذف' : 'Delete'}
                        className="p-1 rounded opacity-60 hover:opacity-100 hover:bg-white/10 cursor-pointer shrink-0"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        )}

        {/* Messages */}
        <div
          ref={scrollRef}
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="flex-1 min-w-0 overflow-y-auto overscroll-y-contain touch-pan-y p-3 space-y-3"
          style={{ overscrollBehavior: 'contain' }}
        >
        {messages.length === 0 ? (
          <div className="space-y-3 py-1">
            <div
              className="rounded-lg p-3 text-xs leading-relaxed"
              style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            >
              {lang === 'ar'
                ? 'أهلاً بك! أنا حورس، هنا لمساعدتك في مراجعة أي بطل أو بيلد أو أداة أو خدعة أو خطة لعب. اسألني عن أي شيء!'
                : 'Hey! I’m Horus, your mini esports study buddy. Ask me about any champion, build, item, trick, or matchup!'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS[game].map((qp, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => sendMessage(lang === 'ar' ? qp.ar : qp.en)}
                  className="px-2.5 py-1.5 rounded-md text-[11px] font-semibold cursor-pointer transition-colors hover:bg-white/[0.08]"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-secondary)',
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
                className="max-w-[88%] rounded-lg px-3 py-2 text-xs leading-relaxed break-words"
                style={{
                  textAlign: msgDir === 'rtl' ? 'right' : 'left',
                  ...(m.role === 'user'
                    ? {
                        backgroundColor: 'var(--brand-gold)',
                        color: 'var(--on-brand)',
                        fontWeight: 600,
                      }
                    : {
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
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
                        if (game === 'valorant') {
                          navigateInSite(`/search/${encodeURIComponent(champ.id)}`);
                          return;
                        }
                        navigateInSite(`/${game}/all/${champ.id}`);
                      },
                      (creator) => {
                        navigateInSite(creator.route);
                      },
                      () => {
                        // Runes live under each MOBA game's section; Valorant
                        // has none, so land on its page instead of a 404.
                        navigateInSite(game === 'valorant' ? '/valorant' : `/${game}/runes`);
                      }
                    )
                  : m.content}
                {m.role === 'assistant' && (
                  <div className="mt-1.5 flex items-center justify-end gap-1">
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
            <span>{lang === 'ar' ? 'حورس بيفكر ويجهزلك الرد...' : 'Horus is thinking...'}</span>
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
          <button type="button" onClick={() => setVoiceError(null)} className="cursor-pointer opacity-75 hover:opacity-100">
            ×
          </button>
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="p-2.5 border-t flex items-center gap-2 shrink-0"
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
      >
        <input
          type="text"
          dir={input.trim() ? detectTextDir(input) : lang === 'ar' ? 'rtl' : 'ltr'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label={lang === 'ar' ? 'اسأل حورس' : 'Ask Horus'}
          placeholder={
            recording
              ? lang === 'ar'
                ? 'حورس يستمع إليك... اضغط على المايك للإيقاف'
                : 'Listening... tap mic to stop'
              : transcribing
              ? lang === 'ar'
                ? 'جاري تحويل الصوت...'
                : 'Transcribing voice...'
              : lang === 'ar'
              ? 'اسأل حورس...'
              : 'Ask Horus...'
          }
          className="flex-1 h-9 px-2.5 rounded-md text-xs outline-none"
          style={{
            backgroundColor: 'var(--bg-base)',
            color: 'var(--text-primary)',
          }}
        />
        <button
          type="button"
          onClick={toggleVoiceRecord}
          disabled={loading || transcribing}
          aria-label={recording ? (lang === 'ar' ? 'إيقاف التسجيل' : 'Stop recording') : (lang === 'ar' ? 'اسأل بالصوت' : 'Voice input')}
          title={recording ? (lang === 'ar' ? 'إيقاف وإرسال' : 'Stop & send') : (lang === 'ar' ? 'اسأل بالصوت' : 'Voice input')}
          className={`h-9 px-2.5 rounded-md font-bold text-xs inline-flex items-center justify-center cursor-pointer transition-colors disabled:opacity-45 ${
            recording ? 'animate-pulse' : 'hover:bg-white/[0.08]'
          }`}
          style={{
            backgroundColor: recording ? 'rgba(239, 68, 68, 0.2)' : 'var(--bg-base)',
            color: recording ? '#f87171' : 'var(--brand-gold)',
            border: recording ? '1px solid rgba(239, 68, 68, 0.5)' : '1px solid var(--border-subtle)',
          }}
        >
          {transcribing ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : recording ? (
            <Square className="w-3.5 h-3.5" />
          ) : (
            <Mic className="w-3.5 h-3.5" />
          )}
        </button>
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label={lang === 'ar' ? 'إرسال' : 'Send'}
          className="h-9 px-3 rounded-md font-extrabold text-xs inline-flex items-center gap-1 cursor-pointer disabled:opacity-45"
          style={{ backgroundColor: 'var(--brand-gold)', color: 'var(--on-brand)' }}
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
