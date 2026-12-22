import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  MessageSquare,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Trash2,
} from 'lucide-react';
import { DDRAGON_VERSION, getChampIcon, getItemIcon } from '../data/cdn';
import { fetchAllItems } from '../services/riotApi';
import type { Lang } from '../types';

const LOL_CHAMP_ALIASES: Record<string, string> = {
  wukong: 'MonkeyKing',
  nunu: 'Nunu',
  'nunu & willump': 'Nunu',
  renata: 'Renata',
  'renata glasc': 'Renata',
  'dr. mundo': 'DrMundo',
  'dr mundo': 'DrMundo',
  'kai\'sa': 'Kaisa',
  kaisa: 'Kaisa',
  'bel\'veth': 'Belveth',
  belveth: 'Belveth',
  'kha\'zix': 'Khazix',
  khazix: 'Khazix',
  'cho\'gath': 'Chogath',
  chogath: 'Chogath',
  'kog\'maw': 'KogMaw',
  kogmaw: 'KogMaw',
  'rek\'sai': 'RekSai',
  reksai: 'RekSai',
  'vel\'koz': 'Velkoz',
  velkoz: 'Velkoz',
  'k\'sante': 'KSante',
  ksante: 'KSante',
  leblanc: 'Leblanc',
  fiddlesticks: 'Fiddlesticks',
  'master yi': 'MasterYi',
  'miss fortune': 'MissFortune',
  'tahm kench': 'TahmKench',
  'twisted fate': 'TwistedFate',
  'lee sin': 'LeeSin',
  'xin zhao': 'XinZhao',
  'aurelion sol': 'AurelionSol',
  'jarvan iv': 'JarvanIV',
};

function toLoLChampId(rawName?: string): string {
  const clean = (rawName || '').trim();
  if (!clean) return '';
  const lower = clean.toLowerCase();
  if (LOL_CHAMP_ALIASES[lower]) return LOL_CHAMP_ALIASES[lower];
  return clean
    .replace(/['’.]/g, '')
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join('');
}

function normalizeItemKey(raw?: string): string {
  return (raw || '')
    .replace(/\([^)]*\)/g, ' ')
    .toLowerCase()
    .replace(/['’`.:,]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function resolveItemIcon(rawName: string | undefined, itemIconMap: Record<string, string>): string | null {
  const key = normalizeItemKey(rawName);
  if (!key) return null;
  if (itemIconMap[key]) return itemIconMap[key];
  const firstPart = key.split(/\s*(?:\/|\bor\b|أو|\+|,|،)\s*/i)[0]?.trim();
  if (firstPart && itemIconMap[firstPart]) return itemIconMap[firstPart];
  // Strictly pick the LONGEST exact word-boundary item name match (>= 6 chars) — never a random short substring.
  let bestUrl: string | null = null;
  let bestLen = 0;
  for (const [k, url] of Object.entries(itemIconMap)) {
    if (k.length < 6 || k.length <= bestLen) continue;
    if (new RegExp(`\\b${escapeRegex(k)}\\b`, 'i').test(key)) {
      bestLen = k.length;
      bestUrl = url;
    }
  }
  return bestUrl;
}

const ItemAvatar: React.FC<{
  name?: string;
  itemIconMap: Record<string, string>;
  size?: number;
}> = ({ name, itemIconMap, size = 32 }) => {
  const [failed, setFailed] = useState(false);
  const src = resolveItemIcon(name, itemIconMap);
  if (!src || failed) {
    return (
      <span
        className="shrink-0 rounded-md border flex items-center justify-center text-[10px] font-black"
        style={{
          width: size,
          height: size,
          backgroundColor: 'rgba(255,255,255,0.05)',
          borderColor: 'rgba(255,255,255,0.08)',
          color: 'var(--text-secondary)',
        }}
      >
        {(name || '?').slice(0, 2).toUpperCase()}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      loading="lazy"
      onError={() => setFailed(true)}
      className="shrink-0 rounded-md object-cover border"
      style={{ width: size, height: size, borderColor: 'rgba(255,255,255,0.12)' }}
    />
  );
};

const EntityAvatar: React.FC<{
  name?: string;
  game?: string;
  valIcons: Record<string, string>;
  size?: number;
}> = ({ name, game, valIcons, size = 32 }) => {
  const [failed, setFailed] = useState(false);
  const clean = (name || '').trim();
  const isVal = /valorant/i.test(game || '');
  const src = !clean
    ? ''
    : isVal
      ? valIcons[clean.toLowerCase()] || ''
      : getChampIcon(toLoLChampId(clean));
  const initials = clean.slice(0, 2).toUpperCase() || '?';

  if (!src || failed) {
    return (
      <span
        className="shrink-0 rounded-md border flex items-center justify-center text-[10px] font-black"
        style={{
          width: size,
          height: size,
          backgroundColor: 'rgba(255,255,255,0.05)',
          borderColor: 'rgba(255,255,255,0.08)',
          color: 'var(--text-secondary)',
        }}
      >
        {initials}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      loading="lazy"
      onError={() => setFailed(true)}
      className="shrink-0 rounded-md object-cover border"
      style={{ width: size, height: size, borderColor: 'rgba(255,255,255,0.1)' }}
    />
  );
};

interface MatchTeamPlayer {
  champion?: string;
  role?: string;
  kda?: string;
  note?: string;
  threat?: string;
}

interface MatchMistake {
  title?: string;
  severity?: string;
  who?: string;
  detail?: string;
}

interface MatchCounterPick {
  against?: string;
  recommended?: string;
  reason?: string;
}

interface MatchItemTip {
  item?: string;
  reason?: string;
}

interface MatchBlameRow {
  target?: string;
  verdict?: string;
  reason?: string;
}

interface MatchLaneMatchup {
  role?: string;
  ally?: string;
  enemy?: string;
  winner?: string;
  betterPick?: string;
  reason?: string;
}

export interface MatchAnalysisResult {
  detectedGame?: string;
  matchResult?: string;
  screenType?: string;
  summary?: string;
  mvpPlayer?: string;
  damageSplit?: string;
  winCondition?: string;
  matchups?: MatchLaneMatchup[];
  myTeam?: MatchTeamPlayer[];
  enemyTeam?: MatchTeamPlayer[];
  mistakes?: MatchMistake[];
  betterPicks?: MatchCounterPick[];
  betterItems?: MatchItemTip[];
  blameBreakdown?: MatchBlameRow[];
  whatShouldHaveHappened?: string[];
}

interface MatchAnalyzerPanelProps {
  lang: Lang;
  game: 'all' | 'wild-rift' | 'lol-pc' | 'valorant';
  onAskInChat?: (summaryPrompt: string) => void;
  initialAnalysis?: MatchAnalysisResult | null;
  initialPreviewUrl?: string | null;
  onAnalysisSaved?: (analysis: MatchAnalysisResult, noteText: string, previewUrl?: string | null) => void;
  onAnalyzeAnother?: () => void;
}

function compressImageToJpeg(file: File, maxDim = 1920, quality = 0.9): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const base64 = dataUrl.split(',')[1] || '';
        resolve({ dataUrl, base64, mimeType: 'image/jpeg' });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

function parseKda(kda?: string): { k: number; d: number; a: number; ratio: number | null } {
  const m = String(kda || '').match(/(\d+)\s*[/\-]\s*(\d+)\s*[/\-]\s*(\d+)/);
  if (!m) return { k: 0, d: 0, a: 0, ratio: null };
  const k = Number(m[1]);
  const d = Number(m[2]);
  const a = Number(m[3]);
  return { k, d, a, ratio: d === 0 ? k + a : (k + a) / d };
}

function kdaColor(ratio: number | null): string {
  if (ratio === null) return 'var(--text-secondary)';
  if (ratio >= 3) return '#14d8c4';
  if (ratio >= 2) return '#34d399';
  if (ratio >= 1.2) return '#d9a84e';
  return '#f87171';
}

function tryRecoverAnalysisJson(raw: string): MatchAnalysisResult | null {
  const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  const slice = start >= 0 && end > start ? cleaned.slice(start, end + 1) : cleaned;
  try {
    return JSON.parse(slice) as MatchAnalysisResult;
  } catch {
    try {
      const repaired = slice
        .replace(/,\s*([}\]])/g, '$1')
        .replace(/:\s*(?![\[\{"'\d\-]|true\b|false\b|null\b)([^,\n\r\}\]]+?)\s*(?=[,\}\]])/g, (_m, val) => {
          const v = String(val).trim().replace(/^"+|"+$/g, '').replace(/"/g, '\\"');
          return `: "${v}"`;
        });
      return JSON.parse(repaired) as MatchAnalysisResult;
    } catch {
      return null;
    }
  }
}

function severityBadgeStyle(sev?: string): { bg: string; color: string; border: string } {
  const s = (sev || '').toLowerCase();
  if (s.includes('حرج') || s.includes('high') || s.includes('مرتفع') || s.includes('رئيسي') || s.includes('primary')) {
    return { bg: 'rgba(239,68,68,0.12)', color: '#f87171', border: 'rgba(239,68,68,0.3)' };
  }
  if (s.includes('متوسط') || s.includes('med') || s.includes('مشترك') || s.includes('shared')) {
    return { bg: 'rgba(245,158,11,0.12)', color: '#fbbf24', border: 'rgba(245,158,11,0.3)' };
  }
  return { bg: 'rgba(16,185,129,0.12)', color: '#34d399', border: 'rgba(16,185,129,0.3)' };
}

const ANALYSIS_STORAGE_KEY = 'horus_match_analysis_v1';

export const MatchAnalyzerPanel: React.FC<MatchAnalyzerPanelProps> = ({
  lang,
  game,
  onAskInChat,
  initialAnalysis,
  initialPreviewUrl,
  onAnalysisSaved,
  onAnalyzeAnother,
}) => {
  const ar = lang !== 'en';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(() => {
    if (initialPreviewUrl !== undefined) return initialPreviewUrl;
    if (initialAnalysis !== undefined) return null;
    try {
      const saved = JSON.parse(localStorage.getItem(ANALYSIS_STORAGE_KEY) || sessionStorage.getItem(ANALYSIS_STORAGE_KEY) || 'null');
      return typeof saved?.previewUrl === 'string' ? saved.previewUrl : null;
    } catch {
      return null;
    }
  });
  const [imagePayload, setImagePayload] = useState<{ base64: string; mimeType: string } | null>(() => {
    const src = initialPreviewUrl !== undefined ? initialPreviewUrl : undefined;
    if (src && src.includes(',')) {
      return { base64: src.split(',')[1] || '', mimeType: 'image/jpeg' };
    }
    if (initialAnalysis !== undefined) return null;
    try {
      const saved = JSON.parse(localStorage.getItem(ANALYSIS_STORAGE_KEY) || sessionStorage.getItem(ANALYSIS_STORAGE_KEY) || 'null');
      if (typeof saved?.previewUrl === 'string' && saved.previewUrl.includes(',')) {
        return { base64: saved.previewUrl.split(',')[1] || '', mimeType: 'image/jpeg' };
      }
      return null;
    } catch {
      return null;
    }
  });
  const [note, setNote] = useState(() => {
    if (initialAnalysis !== undefined) return '';
    try {
      const saved = JSON.parse(localStorage.getItem(ANALYSIS_STORAGE_KEY) || sessionStorage.getItem(ANALYSIS_STORAGE_KEY) || 'null');
      return typeof saved?.note === 'string' ? saved.note : '';
    } catch {
      return '';
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [analysis, setAnalysis] = useState<MatchAnalysisResult | null>(() => {
    if (initialAnalysis !== undefined) return initialAnalysis;
    try {
      const saved = JSON.parse(localStorage.getItem(ANALYSIS_STORAGE_KEY) || sessionStorage.getItem(ANALYSIS_STORAGE_KEY) || 'null');
      return saved?.analysis || null;
    } catch {
      return null;
    }
  });
  const [rawText, setRawText] = useState<string | null>(null);
  const [analysisModel, setAnalysisModel] = useState<string>('');
  const [valIcons, setValIcons] = useState<Record<string, string>>({});
  const [itemIconMap, setItemIconMap] = useState<Record<string, string>>({});
  const [lolChampNames, setLolChampNames] = useState<string[]>([]);
  const [editingSlot, setEditingSlot] = useState<{ team: 'myTeam' | 'enemyTeam'; idx: number } | null>(null);
  const [editingKda, setEditingKda] = useState<{ team: 'myTeam' | 'enemyTeam'; idx: number; val: string } | null>(null);
  const [champSearch, setChampSearch] = useState('');
  const [rosterEdited, setRosterEdited] = useState(false);
  const [zoomedPreview, setZoomedPreview] = useState(false);

  const updateKda = (team: 'myTeam' | 'enemyTeam', idx: number, newKda: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      const list = [...(prev[team] || [])];
      if (!list[idx]) return prev;
      list[idx] = { ...list[idx], kda: newKda.trim() };
      const updated = { ...prev, [team]: list };
      onAnalysisSaved?.(updated, note.trim(), previewUrl);
      return updated;
    });
    setRosterEdited(true);
    setEditingKda(null);
  };

  const toggleMatchResult = () => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      const isWin = /فوز|victory|win/i.test(prev.matchResult || '');
      const next = isWin ? 'خسارة (Defeat)' : 'فوز (Victory)';
      const updated = { ...prev, matchResult: next };
      onAnalysisSaved?.(updated, note.trim(), previewUrl);
      return updated;
    });
    setRosterEdited(true);
  };

  useEffect(() => {
    let active = true;
    fetch(`https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}/data/en_US/champion.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { data?: Record<string, { name?: string }> } | null) => {
        if (!active || !json?.data) return;
        const names = Object.values(json.data)
          .map((c) => c?.name || '')
          .filter(Boolean)
          .sort((a, b) => a.localeCompare(b));
        setLolChampNames(names);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const isValGame = /valorant/i.test(analysis?.detectedGame || game || '');
  const pickableRosterNames = isValGame
    ? Object.keys(valIcons).map((k) => k.charAt(0).toUpperCase() + k.slice(1)).sort()
    : lolChampNames;

  const swapChampion = (team: 'myTeam' | 'enemyTeam', idx: number, newName: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      const list = [...(prev[team] || [])];
      const oldItem = list[idx];
      if (!oldItem) return prev;
      const oldName = oldItem.champion || '';
      list[idx] = { ...oldItem, champion: newName };
      const nextMatchups = (prev.matchups || []).map((mu) => {
        if (team === 'myTeam' && oldName && (mu.ally || '').toLowerCase() === oldName.toLowerCase()) {
          return { ...mu, ally: newName };
        }
        if (team === 'enemyTeam' && oldName && (mu.enemy || '').toLowerCase() === oldName.toLowerCase()) {
          return { ...mu, enemy: newName };
        }
        return mu;
      });
      const updated = { ...prev, [team]: list, matchups: nextMatchups };
      onAnalysisSaved?.(updated, note.trim(), previewUrl);
      return updated;
    });
    setRosterEdited(true);
    setEditingSlot(null);
    setChampSearch('');
  };

  useEffect(() => {
    let active = true;
    fetchAllItems(DDRAGON_VERSION, 'en')
      .then((items) => {
        if (!active || !items) return;
        const map: Record<string, string> = {};
        const entries = Object.entries(items).sort(([idA], [idB]) => Number(idA) - Number(idB));
        for (const [id, info] of entries) {
          // Prefer standard Summoner's Rift item IDs (< 10000) so Arena/Swarm duplicates never overwrite icons
          if (Number(id) >= 10000) continue;
          const url = getItemIcon(id, DDRAGON_VERSION);
          if (!url) continue;
          const k = normalizeItemKey(info?.name);
          if (k && !map[k]) map[k] = url;
        }
        setItemIconMap(map);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetch('https://valorant-api.com/v1/agents?isPlayableCharacter=true')
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { data?: Array<{ displayName?: string; displayIcon?: string }> } | null) => {
        if (!active || !json?.data) return;
        const map: Record<string, string> = {};
        for (const ag of json.data) {
          if (ag.displayName && ag.displayIcon) {
            map[ag.displayName.toLowerCase()] = ag.displayIcon;
          }
        }
        setValIcons(map);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      if (!previewUrl && !analysis && !note) {
        localStorage.removeItem(ANALYSIS_STORAGE_KEY);
        sessionStorage.removeItem(ANALYSIS_STORAGE_KEY);
      } else {
        localStorage.setItem(
          ANALYSIS_STORAGE_KEY,
          JSON.stringify({ previewUrl, analysis, note }),
        );
        sessionStorage.setItem(
          ANALYSIS_STORAGE_KEY,
          JSON.stringify({ previewUrl, analysis, note }),
        );
      }
    } catch {
      // If screenshot is too large for sessionStorage, still persist analysis & note
      try {
        localStorage.setItem(
          ANALYSIS_STORAGE_KEY,
          JSON.stringify({ previewUrl: null, analysis, note }),
        );
        sessionStorage.setItem(
          ANALYSIS_STORAGE_KEY,
          JSON.stringify({ previewUrl: null, analysis, note }),
        );
      } catch {
        // ignore quota errors
      }
    }
  }, [previewUrl, analysis, note]);

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            void handleFile(file);
            return;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  useEffect(() => {
    if (!loading) {
      return;
    }
    setProgress(8);
    const id = window.setInterval(() => {
      setProgress((p) => {
        if (p < 35) return p + 7;
        if (p < 68) return p + 4;
        if (p < 92) return p + 1.5;
        return p;
      });
    }, 320);
    return () => window.clearInterval(id);
  }, [loading]);

  const stages = ar
    ? [
        'ضغط وقراءة الصورة',
        'التعرف على الأبطال والتشكيلتين',
        'تحليل الأخطاء وتوزيع المسؤولية',
        'تجهيز الكونتر بيكس والبيلد الصح',
      ]
    : [
        'Compressing & reading screenshot',
        'Detecting champions & team comps',
        'Scanning mistakes & fault breakdown',
        'Generating counter-picks & item plan',
      ];
  const activeStageIdx = progress < 25 ? 0 : progress < 55 ? 1 : progress < 82 ? 2 : 3;
  const ringRadius = 26;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - Math.min(100, progress) / 100);

  const handleFile = async (file?: File | null) => {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError(ar ? 'ارفع صورة فقط (PNG / JPG / WebP).' : 'Please upload an image file (PNG / JPG / WebP).');
      return;
    }
    try {
      const compressed = await compressImageToJpeg(file);
      setPreviewUrl(compressed.dataUrl);
      setImagePayload({ base64: compressed.base64, mimeType: compressed.mimeType });
      setAnalysis(null);
      setRawText(null);
    } catch {
      setError(ar ? 'تعذر قراءة الصورة، جرّب صورة تانية.' : 'Could not read that image. Please try another.');
    }
  };

  const runAnalysis = async (noteOverride?: string) => {
    if (!imagePayload || loading) return;
    setLoading(true);
    setError(null);
    setAnalysis(null);
    setRawText(null);
    setRosterEdited(false);
    try {
      const res = await fetch('/api/coach-analyze-match', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imagePayload.base64,
          mimeType: imagePayload.mimeType,
          game,
          lang: ar ? 'ar' : 'en',
          note: (noteOverride !== undefined ? noteOverride : note).trim(),
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        model?: string;
        analysis?: MatchAnalysisResult;
        rawText?: string;
      };
      if (!res.ok || !json.ok) {
        setError(json.error || (ar ? 'تعذر تحليل الصورة حالياً.' : 'Failed to analyze screenshot.'));
        return;
      }
      if (json.model) setAnalysisModel(json.model);
      if (json.analysis) {
        setProgress(100);
        setAnalysis(json.analysis);
        onAnalysisSaved?.(json.analysis, note.trim(), previewUrl);
      } else if (json.rawText) {
        const recovered = tryRecoverAnalysisJson(json.rawText);
        setProgress(100);
        if (recovered) {
          setAnalysis(recovered);
          onAnalysisSaved?.(recovered, note.trim(), previewUrl);
        } else {
          setError(ar ? 'الرد من الذكاء الاصطناعي اتقطع — اضغط حلّل الماتش تاني.' : 'Analysis response was incomplete — please tap Analyze Match again.');
        }
      }
    } catch {
      setError(ar ? 'حصل خطأ في الاتصال بالسيرفر، حاول تاني.' : 'Network error while analyzing. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetAll = () => {
    setPreviewUrl(null);
    setImagePayload(null);
    setAnalysis(null);
    setRawText(null);
    setError(null);
    setNote('');
    try {
      sessionStorage.removeItem(ANALYSIS_STORAGE_KEY);
    } catch {
      // ignore
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div dir={ar ? 'rtl' : 'ltr'} className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5">
      {/* Header Intro */}
      <div className="max-w-4xl mx-auto space-y-1">
        <h2 className="text-base sm:text-lg font-black flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <Sparkles className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-gold)' }} />
          <span>{ar ? 'تحليل الماتش بالصورة' : 'Match Screenshot Analyzer'}</span>
        </h2>
        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {ar
            ? 'ارفع سكرين شوت من شاشة نهاية الماتش أو اختيار الأبطال (Draft) — سوبك هيطلعلك التشكيلتين، الأخطاء، أفضل اختيارات مضادة، البيلد الصح، ومين الغلطان بموضوعية.'
            : 'Upload a scoreboard, draft, or in-game screenshot. Sobek breaks down team comps, mistakes, counter-picks, items, and objective fault.'}
        </p>
      </div>

      {/* Upload & Controls Card */}
      <div
        className="max-w-5xl mx-auto rounded-xl border p-4 sm:p-5 space-y-4"
        style={{
          background: '#141414',
          borderColor: 'rgba(255, 255, 255, 0.06)',
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />

        {!previewUrl ? (
          <div className="flex flex-col items-center gap-2.5">
            <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              void handleFile(e.dataTransfer.files?.[0]);
            }}
            className="w-full min-h-[168px] rounded-md border border-dashed flex flex-col items-center justify-center gap-2.5 p-5 cursor-pointer transition-colors"
            style={{
              borderColor: dragging ? 'var(--brand-gold)' : 'var(--border-strong)',
              backgroundColor: dragging ? 'rgba(205, 174, 110, 0.06)' : 'var(--bg-muted)',
            }}
          >
            <ImagePlus className="w-7 h-7" style={{ color: 'var(--brand-gold)' }} />
            <div className="text-xs sm:text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              {ar ? 'اضغط لرفع صورة الماتش أو اسحبها هنا' : 'Click to upload or drag & drop a match screenshot'}
            </div>
            <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              PNG / JPG / WebP — {ar ? 'ضغط تلقائي سريع' : 'Auto-compressed for fast upload'}
            </div>
          </button>
          <button
            type="button"
            onClick={async () => {
              setError(null);
              try {
                if (!navigator.clipboard || !navigator.clipboard.read) {
                  setError(ar ? 'المتصفح لا يدعم زر اللصق هنا — اضغط لاختيار الصورة.' : 'Clipboard paste is not supported here — tap to pick an image.');
                  return;
                }
                const items = await navigator.clipboard.read();
                for (const item of items) {
                  const imgType = item.types.find((t) => t.startsWith('image/'));
                  if (imgType) {
                    const blob = await item.getType(imgType);
                    const file = new File([blob], 'pasted-match.png', { type: imgType });
                    await handleFile(file);
                    return;
                  }
                }
                setError(ar ? 'مفيش صورة في الحافظة حالياً — انسخ صورة الماتش الأول.' : 'No image found in clipboard — copy a screenshot first.');
              } catch {
                setError(ar ? 'تعذر الوصول للحافظة — اسمح باللصق أو ارفع الصورة من الجهاز.' : 'Clipboard access blocked — upload the screenshot instead.');
              }
            }}
            className="mt-2 h-8 px-3 rounded-md border text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-white/[0.05] transition-colors mx-auto"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)', backgroundColor: 'var(--bg-surface)' }}
          >
            {ar ? 'لصق صورة من الحافظة' : 'Paste image from clipboard'}
          </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="relative rounded-md overflow-hidden border bg-black/50" style={{ borderColor: 'var(--border-subtle)' }}>
              <img
                src={previewUrl}
                alt={ar ? 'صورة الماتش' : 'Match screenshot'}
                onClick={() => setZoomedPreview(true)}
                title={ar ? 'اضغط لتكبير الصورة بوضوح كامل' : 'Click to zoom full resolution'}
                className="w-full max-h-[420px] object-contain mx-auto cursor-zoom-in transition-transform hover:brightness-105"
              />
              <button
                type="button"
                onClick={resetAll}
                aria-label={ar ? 'حذف الصورة' : 'Remove image'}
                className="absolute top-2.5 end-2.5 h-8 px-2.5 rounded-md bg-black/75 border border-white/15 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer hover:bg-black/90"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{ar ? 'تغيير' : 'Change'}</span>
              </button>
              <span className="pointer-events-none absolute bottom-2 start-2 px-2 py-0.5 rounded bg-black/70 text-[10px] font-bold text-zinc-200">
                {ar ? 'اضغط على الصورة للتكبير' : 'Tap to zoom'}
              </span>
            </div>
            {zoomedPreview && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label={ar ? 'معاينة الصورة بالحجم الكامل' : 'Full-size screenshot preview'}
                onClick={() => setZoomedPreview(false)}
                className="fixed inset-0 z-[100] bg-black/92 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 cursor-zoom-out"
              >
                <img
                  src={previewUrl}
                  alt={ar ? 'صورة الماتش مكبّرة' : 'Zoomed match screenshot'}
                  className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                />
                <button
                  type="button"
                  onClick={() => setZoomedPreview(false)}
                  aria-label={ar ? 'إغلاق' : 'Close'}
                  className="fixed top-4 end-4 h-10 px-4 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold cursor-pointer"
                >
                  {ar ? 'إغلاق ×' : 'Close ×'}
                </button>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={
              ar
                ? 'ملاحظة اختيارية (مثلاً: أنا Yasuo مِد، إيه اللي كان مفروض أعمله؟)'
                : 'Optional note (e.g. I played Yasuo mid — what should I have built?)'
            }
            className="flex-1 h-10 px-3 rounded-md border text-xs sm:text-sm outline-none focus:border-[var(--brand-gold)]"
            style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          />
          <button
            type="button"
            disabled={!imagePayload || loading}
            onClick={() => void runAnalysis()}
            className="h-10 px-5 rounded-md text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer transition-opacity disabled:opacity-45 shrink-0"
            style={{ backgroundColor: 'var(--brand-gold)', color: 'var(--on-brand)' }}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{loading ? (ar ? 'جاري التحليل...' : 'Analyzing...') : ar ? 'حلّل الماتش' : 'Analyze Match'}</span>
          </button>
        </div>

        {loading && (
          <div
            className="rounded-lg border p-4 sm:p-5 space-y-4"
            style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-strong)' }}
          >
            <div className="flex items-center gap-4">
              {/* Circular Progress Ring */}
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                  <circle cx="32" cy="32" r={ringRadius} stroke="rgba(255,255,255,0.1)" strokeWidth="5" fill="none" />
                  <circle
                    cx="32"
                    cy="32"
                    r={ringRadius}
                    stroke="var(--accent-blue)"
                    strokeWidth="5"
                    strokeLinecap="round"
                    fill="none"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringOffset}
                    style={{ transition: 'stroke-dashoffset 280ms ease-out' }}
                  />
                </svg>
                <span dir="ltr" className="absolute text-xs font-black tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {Math.round(progress)}%
                </span>
              </div>

              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span style={{ color: 'var(--brand-gold)' }}>{stages[activeStageIdx]}</span>
                  <span dir="ltr" className="text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                    {activeStageIdx + 1} / {stages.length}
                  </span>
                </div>
                {/* Linear Progress Bar */}
                <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}>
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, progress)}%`,
                      background: 'linear-gradient(90deg, var(--accent-blue), var(--brand-gold))',
                      transition: 'width 280ms ease-out',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Step Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {stages.map((label, idx) => {
                const done = idx < activeStageIdx;
                const active = idx === activeStageIdx;
                return (
                  <div
                    key={label}
                    className="flex items-center gap-2 text-[11px] px-2.5 py-1.5 rounded-md border"
                    style={{
                      borderColor: active ? 'var(--accent-blue)' : done ? 'rgba(16,185,129,0.35)' : 'var(--border-subtle)',
                      backgroundColor: active ? 'rgba(20,216,196,0.08)' : done ? 'rgba(16,185,129,0.08)' : 'transparent',
                      color: done ? '#34d399' : active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    {done ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : active ? (
                      <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" style={{ color: 'var(--accent-blue)' }} />
                    ) : (
                      <span className="w-3.5 h-3.5 rounded-full border shrink-0" style={{ borderColor: 'var(--border-strong)' }} />
                    )}
                    <span className="truncate font-semibold">{label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-md border text-xs font-semibold flex items-center gap-2" style={{ backgroundColor: 'rgba(239,68,68,0.1)', borderColor: 'rgba(239,68,68,0.3)', color: '#f87171' }}>
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Plain Text Fallback — never show raw JSON braces to user */}
      {rawText && !rawText.trim().startsWith('{') && (
        <div
          className="max-w-5xl mx-auto rounded-lg border p-4 sm:p-5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
        >
          {rawText}
        </div>
      )}

      {/* Structured Modern Analytics Dashboard */}
      {analysis && (() => {
        const myTotals = (analysis.myTeam || []).reduce(
          (acc, p) => {
            const parsed = parseKda(p.kda);
            return { k: acc.k + parsed.k, d: acc.d + parsed.d, a: acc.a + parsed.a };
          },
          { k: 0, d: 0, a: 0 },
        );
        const enemyTotals = (analysis.enemyTeam || []).reduce(
          (acc, p) => {
            const parsed = parseKda(p.kda);
            return { k: acc.k + parsed.k, d: acc.d + parsed.d, a: acc.a + parsed.a };
          },
          { k: 0, d: 0, a: 0 },
        );
        const totalKills = myTotals.k + enemyTotals.k;
        const myShare = totalKills > 0 ? Math.round((myTotals.k / totalKills) * 100) : 50;
        const enemyShare = 100 - myShare;
        const criticalCount = (analysis.mistakes || []).filter((m) => /حرج|high/i.test(m.severity || '')).length;
        const primaryFaultCount = (analysis.blameBreakdown || []).filter((b) => /رئيسي|primary/i.test(b.verdict || '')).length;

        return (
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Corrected-roster re-analyze banner */}
          {rosterEdited && imagePayload && (
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b" style={{ borderColor: 'rgba(217,168,78,0.35)' }}>
              <span className="text-xs font-semibold" style={{ color: 'var(--brand-gold)' }}>
                {ar ? 'عدّلت أسماء الأبطال — تقدر تعيد التحليل بالتشكيلة الصح دلوقتي.' : 'Roster updated — re-analyze with the corrected champions.'}
              </span>
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  const myList = (analysis.myTeam || []).map((p) => `${p.role || ''}: ${p.champion || ''} (${p.kda || ''})`).join(', ');
                  const enList = (analysis.enemyTeam || []).map((p) => `${p.role || ''}: ${p.champion || ''} (${p.kda || ''})`).join(', ');
                  const resHint = analysis.matchResult ? `Result: ${analysis.matchResult}` : '';
                  void runAnalysis(
                    `${note.trim() ? note.trim() + '\n' : ''}CONFIRMED CORRECT ROSTER & RESULT (DO NOT CHANGE THEM):\n${resHint}\nMy team: ${myList}\nEnemy team: ${enList}`
                  );
                }}
                className="h-8 px-3 rounded-md text-[11px] font-extrabold cursor-pointer disabled:opacity-50"
                style={{ backgroundColor: 'var(--brand-gold)', color: 'var(--on-brand)' }}
              >
                {ar ? 'إعادة التحليل بالتشكيلة الصح' : 'Re-analyze with corrected roster'}
              </button>
            </div>
          )}

          {/* Top Summary Header (Clean flat GitHub-style, zero nested boxes) */}
          <div className="pb-5 border-b space-y-4" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                {analysis.detectedGame && (
                  <span
                    className="px-2.5 py-1 rounded border font-extrabold tracking-wide"
                    style={{
                      borderColor: 'rgba(255,255,255,0.12)',
                      color: '#f5f5f5',
                      backgroundColor: 'rgba(255,255,255,0.05)',
                    }}
                  >
                    {analysis.detectedGame}
                  </span>
                )}
                {analysis.matchResult && (
                  <button
                    type="button"
                    onClick={toggleMatchResult}
                    title={ar ? 'اضغط لتصحيح النتيجة (فوز / خسارة)' : 'Click to toggle Victory / Defeat'}
                    className={`px-2.5 py-1 rounded border font-extrabold cursor-pointer transition-opacity hover:opacity-85 ${
                      /فوز|victory|win/i.test(analysis.matchResult)
                        ? 'border-emerald-500/35 text-emerald-400 bg-emerald-500/10'
                        : 'border-rose-500/35 text-rose-400 bg-rose-500/10'
                    }`}
                  >
                    {analysis.matchResult} ↻
                  </button>
                )}
                {analysis.screenType && (
                  <span
                    className="px-2.5 py-1 rounded border font-semibold"
                    style={{
                      borderColor: 'rgba(255,255,255,0.08)',
                      color: 'var(--text-secondary)',
                      backgroundColor: 'transparent',
                    }}
                  >
                    {analysis.screenType}
                  </span>
                )}
                {analysisModel && (
                  <span
                    dir="ltr"
                    className="px-2 py-1 rounded-md border text-[10px] font-mono-code"
                    style={{
                      borderColor: 'rgba(255,255,255,0.1)',
                      color: 'var(--text-secondary)',
                      backgroundColor: 'rgba(255,255,255,0.03)',
                    }}
                  >
                    {analysisModel}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {onAnalyzeAnother && (
                  <button
                    type="button"
                    onClick={onAnalyzeAnother}
                    className="h-8 px-3 rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-110 transition-all"
                    style={{
                      backgroundColor: 'var(--brand-gold)',
                      color: 'var(--on-brand)',
                    }}
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>{ar ? 'تحليل ماتش تاني' : 'Analyze another'}</span>
                  </button>
                )}
                {onAskInChat && (
                  <button
                    type="button"
                    onClick={() =>
                      onAskInChat(
                        ar
                          ? `حلّلت سكرين شوت من ماتش ${analysis.detectedGame || ''}: ${analysis.summary || ''}\nخلينا نناقش التفاصيل وإيه اللي أعمله الماتش الجاي.`
                          : `I analyzed a ${analysis.detectedGame || ''} match screenshot: ${analysis.summary || ''}\nLet's dive deeper into what I should improve next game.`,
                      )
                    }
                    className="h-8 px-3 rounded-md border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-110 transition-all"
                    style={{
                      borderColor: 'rgba(20,216,196,0.4)',
                      color: '#14d8c4',
                      background: 'linear-gradient(135deg, rgba(20,216,196,0.14), rgba(2,132,199,0.08))',
                    }}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{ar ? 'كمّل في الشات' : 'Discuss in chat'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetAll}
                  className="h-8 px-2.5 rounded-md border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer hover:bg-white/[0.06] transition-colors"
                  style={{ borderColor: 'rgba(148,163,184,0.22)', color: '#cbd5e1' }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{ar ? 'تحليل جديد' : 'New'}</span>
                </button>
              </div>
            </div>

            {/* Face-Off Scoreline */}
            {totalKills > 0 && (
              <div
                className="rounded-lg border p-3.5 sm:p-4 space-y-2.5"
                style={{
                  background: '#0f0f0f',
                  borderColor: 'rgba(255, 255, 255, 0.06)',
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[11px] font-bold text-emerald-300">{ar ? 'فريقك' : 'ALLY'}</span>
                    <span dir="ltr" className="text-2xl sm:text-3xl font-black tabular-nums text-emerald-400">{myTotals.k}</span>
                  </div>
                  <span className="text-[10px] font-extrabold tracking-[0.2em] uppercase text-slate-400">VS</span>
                  <div className="flex items-baseline gap-2">
                    <span dir="ltr" className="text-2xl sm:text-3xl font-black tabular-nums text-rose-400">{enemyTotals.k}</span>
                    <span className="text-[11px] font-bold text-rose-300">{ar ? 'الخصم' : 'ENEMY'}</span>
                  </div>
                </div>
                <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-black/50">
                  <div
                    className="h-full transition-all duration-500"
                    style={{ width: `${myShare}%`, background: 'linear-gradient(90deg, #059669, #14d8c4)' }}
                  />
                  <div
                    className="h-full transition-all duration-500"
                    style={{ width: `${enemyShare}%`, background: 'linear-gradient(90deg, #f43f5e, #be123c)' }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] font-bold tabular-nums">
                  <span className="text-emerald-300/90">{myShare}% {ar ? 'سيطرة' : 'share'}</span>
                  <span className="text-rose-300/90">{enemyShare}% {ar ? 'سيطرة' : 'share'}</span>
                </div>
              </div>
            )}

            <p className="text-xs sm:text-sm font-semibold leading-relaxed text-slate-200">
              {analysis.summary}
            </p>

            {/* Simple Clean KPI Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-lg border" style={{ backgroundColor: '#0f0f0f', borderColor: 'rgba(255,255,255,0.06)' }}>
                <div className="text-[10px] font-semibold text-slate-400">{ar ? 'قتلات فريقك' : 'Your Kills'}</div>
                <div dir="ltr" className="text-xl font-black tabular-nums text-emerald-400 mt-0.5">{totalKills > 0 ? myTotals.k : '—'}</div>
              </div>
              <div className="p-3 rounded-lg border" style={{ backgroundColor: '#0f0f0f', borderColor: 'rgba(255,255,255,0.06)' }}>
                <div className="text-[10px] font-semibold text-slate-400">{ar ? 'قتلات الخصم' : 'Enemy Kills'}</div>
                <div dir="ltr" className="text-xl font-black tabular-nums text-rose-400 mt-0.5">{totalKills > 0 ? enemyTotals.k : '—'}</div>
              </div>
              <div className="p-3 rounded-lg border" style={{ backgroundColor: '#0f0f0f', borderColor: 'rgba(255,255,255,0.06)' }}>
                <div className="text-[10px] font-semibold text-slate-400">{ar ? 'أخطاء حرجة' : 'Critical Issues'}</div>
                <div dir="ltr" className="text-xl font-black tabular-nums text-amber-400 mt-0.5">{criticalCount}</div>
              </div>
              <div className="p-3 rounded-lg border" style={{ backgroundColor: '#0f0f0f', borderColor: 'rgba(255,255,255,0.06)' }}>
                <div className="text-[10px] font-semibold text-slate-400">{ar ? 'أسباب رئيسية' : 'Primary Faults'}</div>
                <div dir="ltr" className="text-xl font-black tabular-nums mt-0.5" style={{ color: 'var(--brand-gold)' }}>{primaryFaultCount}</div>
              </div>
            </div>
          </div>

          {/* Team Comp Intel: MVP, Damage Split & Win Condition */}
          {(analysis.mvpPlayer || analysis.damageSplit || analysis.winCondition) && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {analysis.mvpPlayer && (() => {
                const allRoster = [...(analysis.myTeam || []), ...(analysis.enemyTeam || [])];
                const mvpChamp = allRoster.find((p) =>
                  p.champion && analysis.mvpPlayer!.toLowerCase().includes(p.champion.toLowerCase())
                )?.champion;
                return (
                  <div className="p-3.5 rounded-lg border space-y-1.5" style={{ backgroundColor: '#141414', borderColor: 'rgba(255,255,255,0.06)' }}>
                    <div className="text-[10px] font-bold uppercase" style={{ color: 'var(--brand-gold)' }}>{ar ? 'أفضل لاعب (MVP)' : 'Match MVP'}</div>
                    <div className="flex items-start gap-2.5">
                      {mvpChamp && <EntityAvatar name={mvpChamp} game={analysis.detectedGame} valIcons={valIcons} size={32} />}
                      <p className="text-xs leading-relaxed text-zinc-200">{analysis.mvpPlayer}</p>
                    </div>
                  </div>
                );
              })()}
              {analysis.damageSplit && (
                <div className="p-3.5 rounded-lg border space-y-1" style={{ backgroundColor: '#141414', borderColor: 'rgba(255,255,255,0.06)' }}>
                  <div className="text-[10px] font-bold uppercase" style={{ color: 'var(--brand-gold)' }}>{ar ? 'توزيع الضرر والمقاومة' : 'Damage Split'}</div>
                  <p className="text-xs leading-relaxed text-zinc-200">{analysis.damageSplit}</p>
                </div>
              )}
              {analysis.winCondition && (
                <div className="p-3.5 rounded-lg border space-y-1" style={{ backgroundColor: '#141414', borderColor: 'rgba(255,255,255,0.06)' }}>
                  <div className="text-[10px] font-bold uppercase text-emerald-400">{ar ? 'شرط الفوز الحقيقي' : 'Win Condition'}</div>
                  <p className="text-xs leading-relaxed text-zinc-200">{analysis.winCondition}</p>
                </div>
              )}
            </div>
          )}

          {/* Teams Scoreboard (Clean GitHub-style hairline list + inline click-to-swap champion picker) */}
          {((analysis.myTeam?.length || 0) > 0 || (analysis.enemyTeam?.length || 0) > 0) && (
            <div id="roster-edit-section" className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
              {([
                { key: 'myTeam' as const, title: ar ? 'فريقك (معاك)' : 'Your Team', color: 'text-emerald-400', icon: <Shield className="w-3.5 h-3.5" />, totals: myTotals, rows: analysis.myTeam || [] },
                { key: 'enemyTeam' as const, title: ar ? 'الفريق المنافس (ضدك)' : 'Enemy Team', color: 'text-rose-400', icon: <Swords className="w-3.5 h-3.5" />, totals: enemyTotals, rows: analysis.enemyTeam || [] },
              ]).map((side) => (
                <div key={side.key} className="space-y-1">
                  <div className={`pb-2 border-b flex items-center justify-between text-xs font-black ${side.color}`} style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                    <span className="flex items-center gap-1.5">{side.icon}{side.title}</span>
                    <span dir="ltr" className="font-mono-code text-[11px]">{side.totals.k} / {side.totals.d} / {side.totals.a}</span>
                  </div>
                  <div className="text-[11px] pb-1.5 font-medium" style={{ color: 'var(--text-secondary)' }}>
                    {ar
                      ? 'لو لقيت أي بطل أو KDA غلط، اضغط على صورة البطل الكبيرة أو رقم الـ KDA لتعديله بنفسك.'
                      : 'If any champion or KDA looks wrong, tap the portrait or KDA to fix it.'}
                  </div>
                  <div className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                    {side.rows.map((p, i) => {
                      const parsed = parseKda(p.kda);
                      const kp = side.totals.k > 0 ? Math.min(100, Math.round(((parsed.k + parsed.a) / side.totals.k) * 100)) : 0;
                      const isEditing = editingSlot?.team === side.key && editingSlot.idx === i;
                      const isEditingKdaRow = editingKda?.team === side.key && editingKda.idx === i;
                      const filteredNames = isEditing
                        ? pickableRosterNames.filter((n) => n.toLowerCase().includes(champSearch.trim().toLowerCase())).slice(0, 18)
                        : [];
                      const st = side.key === 'enemyTeam' ? severityBadgeStyle(p.threat) : null;
                      return (
                        <div key={i} className="py-2.5 space-y-1.5 text-xs relative">
                          <div className="flex items-start justify-between gap-2.5">
                            <div className="flex items-start gap-3 min-w-0">
                              <button
                                type="button"
                                onClick={() => {
                                  if (isEditing) {
                                    setEditingSlot(null);
                                    setChampSearch('');
                                  } else {
                                    setEditingSlot({ team: side.key, idx: i });
                                    setChampSearch('');
                                  }
                                }}
                                title={ar ? 'اضغط على الصورة لتغيير البطل' : 'Tap portrait to change champion'}
                                className="relative shrink-0 rounded-lg ring-1 ring-white/10 hover:ring-2 hover:ring-[var(--brand-gold)] transition-all cursor-pointer overflow-hidden"
                              >
                                <EntityAvatar name={p.champion} game={analysis.detectedGame} valIcons={valIcons} size={48} />
                              </button>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-bold text-[13px]" style={{ color: 'var(--text-primary)' }}>
                                    {p.champion || '—'}
                                  </span>
                                  {p.role && <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>· {p.role}</span>}
                                </div>
                                {p.note && <div className="text-[11px] mt-0.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{p.note}</div>}
                              </div>
                            </div>
                            <div className="text-end shrink-0" dir="ltr">
                              {isEditingKdaRow ? (
                                <input
                                  autoFocus
                                  value={editingKda.val}
                                  onChange={(e) => setEditingKda({ ...editingKda, val: e.target.value })}
                                  onBlur={() => updateKda(side.key, i, editingKda.val)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') updateKda(side.key, i, editingKda.val);
                                    if (e.key === 'Escape') setEditingKda(null);
                                  }}
                                  className="w-20 h-7 px-1.5 rounded border text-xs font-mono-code text-center outline-none"
                                  style={{ backgroundColor: '#0d0d0d', borderColor: 'var(--brand-gold)', color: '#fff' }}
                                />
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setEditingKda({ team: side.key, idx: i, val: p.kda || '' })}
                                  title={ar ? 'اضغط لتعديل الـ KDA' : 'Tap to edit KDA'}
                                  className="font-mono-code font-bold text-xs hover:underline cursor-pointer"
                                  style={{ color: 'var(--text-primary)' }}
                                >
                                  {p.kda || '—/—/—'}
                                </button>
                              )}
                              {parsed.ratio !== null && (
                                <div className="text-[10px] font-bold tabular-nums" style={{ color: st ? st.color : kdaColor(parsed.ratio) }}>
                                  {parsed.ratio.toFixed(1)} KDA
                                </div>
                              )}
                            </div>
                          </div>

                          {isEditing && (
                            <div className="pt-1.5 space-y-1.5">
                              <input
                                autoFocus
                                value={champSearch}
                                onChange={(e) => setChampSearch(e.target.value)}
                                placeholder={ar ? 'اكتب اسم البطل الصح (مثال: Udyr)...' : 'Search champion (e.g. Udyr)...'}
                                className="w-full h-8 px-2.5 rounded-md border text-xs outline-none"
                                style={{ backgroundColor: '#0d0d0d', borderColor: 'rgba(217,168,78,0.45)', color: 'var(--text-primary)' }}
                              />
                              <div className="max-h-44 overflow-y-auto flex flex-wrap gap-1.5 py-1">
                                {filteredNames.map((name) => (
                                  <button
                                    key={name}
                                    type="button"
                                    onClick={() => swapChampion(side.key, i, name)}
                                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer hover:bg-white/[0.1]"
                                    style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }}
                                  >
                                    <EntityAvatar name={name} game={analysis.detectedGame} valIcons={valIcons} size={18} />
                                    <span>{name}</span>
                                  </button>
                                ))}
                                {filteredNames.length === 0 && (
                                  <button
                                    type="button"
                                    onClick={() => champSearch.trim() && swapChampion(side.key, i, champSearch.trim())}
                                    className="text-[11px] font-bold px-2.5 py-1 rounded-md cursor-pointer"
                                    style={{ color: 'var(--brand-gold)', backgroundColor: 'rgba(217,168,78,0.12)' }}
                                  >
                                    {ar ? `استخدام "${champSearch.trim()}"` : `Use "${champSearch.trim()}"`}
                                  </button>
                                )}
                              </div>
                            </div>
                          )}

                          {side.totals.k > 0 && (
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1 rounded-full overflow-hidden bg-white/[0.06]">
                                <div className="h-full rounded-full" style={{ width: `${kp}%`, backgroundColor: st ? st.color : kdaColor(parsed.ratio) }} />
                              </div>
                              <span dir="ltr" className="text-[10px] tabular-nums shrink-0" style={{ color: 'var(--text-secondary)' }}>
                                KP {kp}%
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Lane-by-Lane Matchup Breakdown (Clean structured cards: who won, better pick, and WHY) */}
          {(analysis.matchups?.length || 0) > 0 && (
            <div className="rounded-lg border p-4 sm:p-5 space-y-3.5" style={{ backgroundColor: '#141414', borderColor: 'rgba(255,255,255,0.06)' }}>
              <div className="space-y-0.5">
                <h3 className="text-sm font-black" style={{ color: 'var(--brand-gold)' }}>
                  {ar ? 'مقارنة كل دور (مين كسب ومين كان مفروض يتختار وليه؟)' : 'Lane-by-Lane Matchups & Why'}
                </h3>
                <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  {ar ? 'كل دور مترتب لوحده: مواجهة فريقك ضد الخصم، النتيجة، والاختيار الأفضل مع السبب.' : 'Each role card shows the matchup, who won, and the recommended pick with its reason.'}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(analysis.matchups || []).map((mu, i) => {
                  const allyWon = /فريقك|ally|you/i.test(mu.winner || '');
                  const enemyWon = /الخصم|enemy/i.test(mu.winner || '');
                  const cleanBetter = (mu.betterPick || '').trim();
                  const showBetter = Boolean(cleanBetter) && cleanBetter.toLowerCase() !== (mu.ally || '').trim().toLowerCase() && !allyWon;
                  const allyIdx = (analysis.myTeam || []).findIndex((p) => (p.champion || '').toLowerCase() === (mu.ally || '').toLowerCase());
                  const enemyIdx = (analysis.enemyTeam || []).findIndex((p) => (p.champion || '').toLowerCase() === (mu.enemy || '').toLowerCase());
                  return (
                    <article
                      key={i}
                      className="rounded-lg border p-3.5 space-y-3 flex flex-col justify-between"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: enemyWon ? 'rgba(244,63,94,0.22)' : allyWon ? 'rgba(52,211,153,0.22)' : 'rgba(255,255,255,0.07)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded text-[11px] font-black tracking-wide" style={{ backgroundColor: 'rgba(255,255,255,0.07)', color: 'var(--text-primary)' }}>
                          {mu.role || '—'}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                            allyWon
                              ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
                              : enemyWon
                              ? 'text-rose-400 border-rose-500/30 bg-rose-500/10'
                              : 'text-zinc-300 border-white/10 bg-white/5'
                          }`}
                        >
                          {allyWon
                            ? ar ? 'فريقك كسب الدور' : 'Your team won'
                            : enemyWon
                            ? ar ? 'الخصم كسب الدور' : 'Enemy won'
                            : ar ? 'دور متعادل' : 'Even lane'}
                        </span>
                      </div>

                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <button type="button" onClick={() => { if (allyIdx >= 0) { setEditingSlot({ team: 'myTeam', idx: allyIdx }); setChampSearch(''); document.getElementById('roster-edit-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }} title={ar ? 'اضغط لتغيير البطل' : 'Tap to swap champion'} className="shrink-0 rounded-full ring-1 ring-white/10 hover:ring-2 hover:ring-[var(--brand-gold)] cursor-pointer transition-all"><EntityAvatar name={mu.ally} game={analysis.detectedGame} valIcons={valIcons} size={32} /></button>
                          <div className="min-w-0">
                            <div className="text-[10px] text-emerald-400/80 font-semibold">{ar ? 'فريقك' : 'Ally'}</div>
                            <div className="font-bold text-zinc-100 truncate">{mu.ally || '—'}</div>
                          </div>
                        </div>
                        <span className="text-[10px] font-black text-zinc-500 px-1">VS</span>
                        <div className="flex items-center justify-end gap-2 min-w-0 text-end">
                          <div className="min-w-0">
                            <div className="text-[10px] text-rose-400/80 font-semibold">{ar ? 'الخصم' : 'Enemy'}</div>
                            <div className="font-bold text-zinc-100 truncate">{mu.enemy || '—'}</div>
                          </div>
                          <button type="button" onClick={() => { if (enemyIdx >= 0) { setEditingSlot({ team: 'enemyTeam', idx: enemyIdx }); setChampSearch(''); document.getElementById('roster-edit-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }} title={ar ? 'اضغط لتغيير البطل' : 'Tap to swap champion'} className="shrink-0 rounded-full ring-1 ring-white/10 hover:ring-2 hover:ring-[var(--brand-gold)] cursor-pointer transition-all"><EntityAvatar name={mu.enemy} game={analysis.detectedGame} valIcons={valIcons} size={32} /></button>
                        </div>
                      </div>

                      <div
                        className="rounded-md border p-2.5 space-y-1.5 text-[11px] leading-relaxed"
                        style={{
                          backgroundColor: showBetter ? 'rgba(217,168,78,0.06)' : allyWon ? 'rgba(52,211,153,0.05)' : 'rgba(255,255,255,0.03)',
                          borderColor: showBetter ? 'rgba(217,168,78,0.28)' : allyWon ? 'rgba(52,211,153,0.22)' : 'rgba(255,255,255,0.06)',
                        }}
                      >
                        {showBetter ? (
                          <div className="flex items-center gap-2 flex-wrap">
                            <EntityAvatar name={cleanBetter.split(/أو|or|\//i)[0]?.trim()} game={analysis.detectedGame} valIcons={valIcons} size={22} />
                            <span className="font-extrabold" style={{ color: 'var(--brand-gold)' }}>
                              {ar ? `كان الأفضل تختار ${cleanBetter} ضد ${mu.enemy || ''}` : `Better pick: ${cleanBetter} vs ${mu.enemy || ''}`}
                            </span>
                          </div>
                        ) : allyWon ? (
                          <div className="font-extrabold text-emerald-400">
                            {ar ? `اختيار ناجح — ${mu.ally || ''} أدّى دوره صح` : `Good pick — ${mu.ally || ''} won the matchup`}
                          </div>
                        ) : null}
                        {mu.reason && (
                          <p style={{ color: 'var(--text-secondary)' }}>
                            <strong style={{ color: 'var(--text-primary)' }}>{ar ? 'ليه؟ ' : 'Why? '}</strong>
                            {mu.reason}
                          </p>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* Mistakes & Fault Grid (Clean flat hairline lists — zero box clutter) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
            {(analysis.mistakes?.length || 0) > 0 && (
              <div className="space-y-1">
                <h3 className="pb-2 border-b text-xs font-black flex items-center gap-1.5 text-amber-400" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{ar ? 'الأخطاء اللي ظهرت' : 'Key Mistakes Found'}</span>
                </h3>
                <div className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                  {(analysis.mistakes || []).map((m, i) => {
                    const st = severityBadgeStyle(m.severity);
                    return (
                      <div key={i} className="py-2.5 space-y-0.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold" style={{ color: 'var(--text-primary)' }}>{m.title}</span>
                          {m.severity && (
                            <span className="text-[10px] font-bold shrink-0" style={{ color: st.color }}>
                              {m.severity}
                            </span>
                          )}
                        </div>
                        {m.detail && <p className="text-[11px] sm:text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{m.detail}</p>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {(analysis.blameBreakdown?.length || 0) > 0 && (
              <div className="space-y-1">
                <h3 className="pb-2 border-b text-xs font-black" style={{ color: 'var(--text-primary)', borderColor: 'rgba(255,255,255,0.08)' }}>
                  {ar ? 'مين الغلطان ومين مش غلطان؟' : 'Fault Breakdown'}
                </h3>
                <div className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                  {(analysis.blameBreakdown || []).map((b, i) => {
                    const st = severityBadgeStyle(b.verdict);
                    const allRoster = [...(analysis.myTeam || []), ...(analysis.enemyTeam || [])];
                    const matchedChamp = allRoster.find((p) =>
                      p.champion && (b.target || '').toLowerCase().includes(p.champion.toLowerCase())
                    )?.champion;
                    return (
                      <div key={i} className="py-2.5 flex items-start justify-between gap-2.5 text-xs">
                        <div className="flex items-start gap-2.5 min-w-0">
                          {matchedChamp && <EntityAvatar name={matchedChamp} game={analysis.detectedGame} valIcons={valIcons} size={28} />}
                          <div className="min-w-0 space-y-0.5">
                            <div className="font-bold" style={{ color: 'var(--text-primary)' }}>{b.target}</div>
                            {b.reason && <div className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{b.reason}</div>}
                          </div>
                        </div>
                        {b.verdict && (
                          <span className="text-[10px] font-bold shrink-0" style={{ color: st.color }}>
                            {b.verdict}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Better Picks & Better Items */}
          {((analysis.betterPicks?.length || 0) > 0 || (analysis.betterItems?.length || 0) > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {(analysis.betterPicks?.length || 0) > 0 && (
                <div className="rounded-lg border p-4 space-y-2.5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                  <h3 className="text-xs font-black" style={{ color: 'var(--brand-gold)' }}>
                    {ar ? 'كان مفروض تختار إيه قدام مين؟' : 'Better Counter Picks'}
                  </h3>
                  <div className="space-y-2">
                    {(analysis.betterPicks || []).map((c, i) => (
                      <div key={i} className="p-2.5 rounded-md border text-xs flex items-start gap-2.5" style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}>
                        <EntityAvatar name={(c.recommended || '').split(/أو|or|\//i)[0]?.trim()} game={analysis.detectedGame} valIcons={valIcons} size={30} />
                        <div className="min-w-0 space-y-0.5">
                          <div className="font-bold" style={{ color: 'var(--text-primary)' }}>
                            {ar ? `كان الأفضل: ${c.recommended}` : c.recommended}{' '}
                            <span className="font-normal text-[11px]" style={{ color: 'var(--text-secondary)' }}>{ar ? `ضد ${c.against}` : `vs ${c.against}`}</span>
                          </div>
                          {c.reason && (
                            <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                              <strong style={{ color: 'var(--text-primary)' }}>{ar ? 'ليه؟ ' : 'Why? '}</strong>
                              {c.reason}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(analysis.betterItems?.length || 0) > 0 && (
                <div className="rounded-lg border p-4 space-y-2.5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                  <h3 className="text-xs font-black" style={{ color: 'var(--accent-blue)' }}>
                    {ar ? 'أدوات / بيلدات مقترحة' : 'Recommended Items'}
                  </h3>
                  <div className="space-y-2">
                    {(analysis.betterItems || []).map((it, i) => (
                      <div key={i} className="p-2.5 rounded-md border text-xs flex items-start gap-2.5" style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}>
                        <ItemAvatar name={it.item} itemIconMap={itemIconMap} size={34} />
                        <div className="min-w-0 space-y-0.5">
                          <div className="font-bold" style={{ color: 'var(--text-primary)' }}>{it.item}</div>
                          {it.reason && (
                            <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                              <strong style={{ color: 'var(--text-primary)' }}>{ar ? 'ليه؟ ' : 'Why? '}</strong>
                              {it.reason}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Action Plan */}
          {(analysis.whatShouldHaveHappened?.length || 0) > 0 && (
            <div className="rounded-lg border p-4 space-y-2.5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
              <h3 className="text-xs font-black flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{ar ? 'المفروض كان يحصل إيه؟' : 'What Should Have Happened'}</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(analysis.whatShouldHaveHappened || []).map((step, i) => (
                  <div key={i} className="p-3 rounded-md border text-xs leading-relaxed flex items-start gap-2" style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}>
                    <span className="font-black shrink-0" style={{ color: 'var(--brand-gold)' }}>{i + 1}.</span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        );
      })()}
    </div>
  );
};
