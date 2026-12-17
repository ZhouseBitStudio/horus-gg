import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Compass,
  ExternalLink,
  Globe2,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Play,
  Sparkles,
  Swords,
  Users,
  X,
} from 'lucide-react';
import { getChampIcon, getChampSplash } from '../data/cdn';
import { RUNETERRA_REGIONS, getChampionLoreProfile } from '../data/championLoreData';
import { RUNETERRA_TIMELINE } from '../data/runeterraTimeline';
import { RUNETERRA_WORLD, type WorldGalleryImage } from '../data/runeterraWorldData';
import { CHAMPION_LORE_VIDEOS } from '../data/videoGuidesData';
import { fetchChampionDetail, type DDragonChampionSummary } from '../services/riotApi';
import { navigateRoute } from '../utils/navigation';
import type { Lang } from '../types';

interface RuneterraLoreViewProps {
  lang: Lang;
  allChampions: DDragonChampionSummary[];
  liveVersion: string;
}

// Approximate positions on a stylized map of Runeterra. The map is a visual
// index, not a cartographic claim, so it is drawn loose and labelled as such.
const REGION_POS: Record<string, { x: number; y: number; r: number }> = {
  freljord: { x: 360, y: 90, r: 54 },
  demacia: { x: 230, y: 220, r: 42 },
  noxus: { x: 460, y: 215, r: 48 },
  ionia: { x: 745, y: 255, r: 54 },
  piltover: { x: 315, y: 305, r: 26 },
  zaun: { x: 352, y: 338, r: 26 },
  targon: { x: 112, y: 300, r: 40 },
  bilgewater: { x: 300, y: 430, r: 34 },
  shadowisles: { x: 112, y: 470, r: 34 },
  shurima: { x: 505, y: 435, r: 70 },
  ixtal: { x: 672, y: 455, r: 42 },
  void: { x: 395, y: 552, r: 38 },
  bandle: { x: 845, y: 125, r: 30 },
};

const REGION_ORDER = [
  'ionia',
  'demacia',
  'noxus',
  'freljord',
  'piltover',
  'zaun',
  'shurima',
  'targon',
  'ixtal',
  'bilgewater',
  'shadowisles',
  'void',
  'bandle',
  'runeterra',
];

const WORLD_ORDER = [
  'ionia',
  'demacia',
  'noxus',
  'freljord',
  'piltover',
  'zaun',
  'shurima',
  'targon',
  'ixtal',
  'bilgewater',
  'shadowisles',
  'void',
  'bandle',
];

const shortRegionName = (nameAr: string): string => nameAr.replace(/\s*\([^)]*\)\s*$/, '').trim();

export const RuneterraLoreView: React.FC<RuneterraLoreViewProps> = ({ lang, allChampions, liveVersion }) => {
  const ar = lang !== 'en';
  const [activeRegion, setActiveRegion] = useState<string>('ionia');
  const [activeChampId, setActiveChampId] = useState<string | null>(null);
  const [openEra, setOpenEra] = useState<number>(0);
  const [showOfficialText, setShowOfficialText] = useState<boolean>(false);
  const [lightbox, setLightbox] = useState<WorldGalleryImage | null>(null);

  // Full official champion biography, fetched from Riot's Data Dragon when a
  // champion is opened, and cached per language so switching is instant.
  const loreCache = useRef<Record<string, string>>({});
  const [fullLore, setFullLore] = useState<{ id: string; loading: boolean; text?: string } | null>(null);

  // Group every champion by its lore region (the same mapping the champion
  // pages use, so the story stays consistent across the site).
  const championsByRegion = useMemo(() => {
    const groups: Record<string, DDragonChampionSummary[]> = {};
    for (const champ of allChampions) {
      const profile = getChampionLoreProfile(champ.id, champ.tags || [], champ.name);
      const key = profile.region.id;
      if (!groups[key]) groups[key] = [];
      groups[key].push(champ);
    }
    for (const list of Object.values(groups)) {
      list.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    }
    return groups;
  }, [allChampions]);

  const totals = useMemo(() => {
    let gallery = 0;
    let media = 0;
    for (const w of Object.values(RUNETERRA_WORLD)) {
      gallery += w.gallery.length;
      media += w.videos.length + w.stories.length;
    }
    return { gallery, media };
  }, []);

  const region = RUNETERRA_REGIONS[activeRegion] || RUNETERRA_REGIONS.runeterra;
  const world = RUNETERRA_WORLD[activeRegion];
  const regionChamps = championsByRegion[activeRegion] || [];
  const activeChamp = activeChampId ? allChampions.find((c) => c.id === activeChampId) || null : null;
  const activeProfile = activeChamp
    ? getChampionLoreProfile(activeChamp.id, activeChamp.tags || [], activeChamp.name)
    : null;
  const activeVideos = activeChamp ? CHAMPION_LORE_VIDEOS[activeChamp.id] || [] : [];

  const champName = (id: string): string => {
    const found = allChampions.find((c) => c.id.toLowerCase() === id.toLowerCase());
    return found ? found.name : id;
  };

  const selectRegion = (key: string, scroll = false) => {
    setActiveRegion(key);
    setShowOfficialText(false);
    if (scroll) {
      window.setTimeout(() => {
        document.getElementById('region-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  useEffect(() => {
    if (!activeChampId) {
      setFullLore(null);
      return;
    }
    const cacheKey = `${lang}:${activeChampId}`;
    const cached = loreCache.current[cacheKey];
    if (cached) {
      setFullLore({ id: activeChampId, loading: false, text: cached });
      return;
    }
    let alive = true;
    setFullLore({ id: activeChampId, loading: true });
    fetchChampionDetail(liveVersion, activeChampId, lang).then((detail) => {
      if (!alive) return;
      const text = detail?.lore || '';
      if (text) loreCache.current[cacheKey] = text;
      setFullLore({ id: activeChampId, loading: false, text });
    });
    return () => {
      alive = false;
    };
  }, [activeChampId, lang, liveVersion]);

  // Close dialogs on Escape and lock background scrolling while one is open.
  const dialogOpen = Boolean(activeChampId || lightbox);
  useEffect(() => {
    if (!dialogOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveChampId(null);
        setLightbox(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [dialogOpen]);

  return (
    <div className="page-wrap py-8 sm:py-10 page-stack">
      {/* Hero */}
      <header
        className="relative overflow-hidden rounded-3xl border p-6 sm:p-10"
        style={{
          borderColor: 'var(--border-subtle)',
          background: 'linear-gradient(135deg, rgba(200,170,110,0.14), rgba(10,14,22,0.4) 45%, rgba(59,130,246,0.12))',
        }}
      >
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          <div className="absolute -top-24 -start-16 w-72 h-72 rounded-full blur-3xl" style={{ backgroundColor: 'rgba(200,170,110,0.18)' }} />
          <div className="absolute -bottom-28 end-0 w-80 h-80 rounded-full blur-3xl" style={{ backgroundColor: 'rgba(59,130,246,0.14)' }} />
        </div>
        <div className="relative space-y-3 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-black border" style={{ borderColor: 'var(--border-strong)', color: 'var(--brand-gold)' }}>
            <Globe2 className="w-3.5 h-3.5" />
            {ar ? 'عالم ليج أوف ليجيندز' : 'The World of League of Legends'}
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">{ar ? 'رونتيرا: القصة والعوالم' : 'Runeterra: Story & Worlds'}</h1>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {ar
              ? 'كل عالم لوحده: صوره الرسمية، تاريخه كامل، أبطاله وقصصهم الكاملة، والفيديوهات والقصص المصورة اللي بتحكي حكايته. دوّر في العوالم تحت وافتح أي بطل تقرأ قصته كلها.'
              : 'Every world on its own: official artwork, full history, its champions and their complete stories, plus the videos and comics that tell its tale.'}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {[
              { icon: <Globe2 className="w-3.5 h-3.5" />, label: ar ? `${WORLD_ORDER.length} عالم ومنطقة` : `${WORLD_ORDER.length} worlds & regions` },
              { icon: <Users className="w-3.5 h-3.5" />, label: ar ? `${allChampions.length} بطل بقصصهم` : `${allChampions.length} champions` },
              { icon: <ImageIcon className="w-3.5 h-3.5" />, label: ar ? `${totals.gallery} صورة رسمية` : `${totals.gallery} official artworks` },
              { icon: <Play className="w-3.5 h-3.5" />, label: ar ? `${totals.media} فيديو وقصة` : `${totals.media} videos & stories` },
            ].map((s, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
              >
                <span style={{ color: 'var(--brand-gold)' }}>{s.icon}</span>
                {s.label}
              </span>
            ))}
          </div>
        </div>
      </header>

      {/* Worlds gallery: official regional key art, hosted locally */}
      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3 flex-wrap">
          <div>
            <h2 className="text-xl font-black flex items-center gap-2">
              <ImageIcon className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
              {ar ? 'صور العوالم' : 'Worlds Gallery'}
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {ar ? 'دوس على أي عالم تفتح صوره وتاريخه وأبطاله كاملين.' : 'Tap any world to open its artwork, history and champions.'}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {WORLD_ORDER.map((key) => {
            const meta = RUNETERRA_REGIONS[key];
            const w = RUNETERRA_WORLD[key];
            if (!meta || !w) return null;
            const count = championsByRegion[key]?.length || 0;
            const active = key === activeRegion;
            return (
              <button
                key={key}
                type="button"
                onClick={() => selectRegion(key, true)}
                aria-pressed={active}
                className="group relative aspect-[16/9] rounded-2xl overflow-hidden border text-start cursor-pointer transition-all hover:-translate-y-0.5"
                style={{
                  borderColor: active ? meta.color : 'var(--border-subtle)',
                  boxShadow: active ? `0 0 0 1px ${meta.color}88, 0 12px 30px -18px ${meta.color}` : 'none',
                }}
              >
                <img
                  src={w.hero}
                  alt={ar ? shortRegionName(meta.nameAr) : meta.nameEn}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(5,8,13,0.05) 0%, rgba(5,8,13,0.35) 45%, rgba(5,8,13,0.95) 100%)' }} />
                <span className="absolute top-2.5 start-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black text-white" style={{ backgroundColor: `${meta.color}dd` }}>
                  <Sparkles className="w-2.5 h-2.5" />
                  {ar ? shortRegionName(meta.nameAr) : meta.nameEn}
                </span>
                <span className="absolute inset-x-0 bottom-0 p-3 flex items-end justify-between gap-2">
                  <span className="min-w-0">
                    <span className="block text-base font-black text-white truncate">{ar ? shortRegionName(meta.nameAr) : meta.nameEn}</span>
                    <span className="block text-[11px] font-bold text-white/85 truncate">{meta.nameEn}</span>
                  </span>
                  <span className="shrink-0 px-2 py-1 rounded-lg text-[10px] font-black text-white" style={{ backgroundColor: 'rgba(5,8,13,0.65)', border: `1px solid ${meta.color}88` }}>
                    {ar ? `${count} بطل` : `${count} champs`}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Map + quick region picker */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-5">
        <div className="riot-panel p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-sm font-black flex items-center gap-2">
              <Compass className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
              {ar ? 'خريطة العوالم' : 'Worlds Map'}
            </div>
            <span className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
              {ar ? 'خريطة تقريبية للمناطق' : 'Approximate regions map'}
            </span>
          </div>
          <div className="relative w-full rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--border-subtle)', background: 'radial-gradient(ellipse at 40% 30%, #0d1521, #070a10 70%)' }}>
            <svg viewBox="0 0 960 620" className="w-full h-auto" role="group" aria-label={ar ? 'خريطة تقريبية لمناطق رونتيرا' : 'Approximate map of Runeterra regions'}>
              <defs>
                <pattern id="lore-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#ffffff08" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="960" height="620" fill="url(#lore-grid)" />
              <g fill="#ffffff05" stroke="#ffffff08">
                <ellipse cx="400" cy="280" rx="260" ry="180" />
                <ellipse cx="520" cy="450" rx="220" ry="130" />
                <ellipse cx="700" cy="300" rx="120" ry="90" />
              </g>
              {Object.entries(REGION_POS).map(([key, pos]) => {
                const meta = RUNETERRA_REGIONS[key];
                if (!meta) return null;
                const active = key === activeRegion;
                return (
                  <g
                    key={key}
                    onClick={() => selectRegion(key, true)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={ar ? shortRegionName(meta.nameAr) : meta.nameEn}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectRegion(key, true);
                      }
                    }}
                  >
                    <circle cx={pos.x} cy={pos.y} r={pos.r * (active ? 1.18 : 1)} fill={meta.color} opacity={active ? 0.28 : 0.14} />
                    <circle cx={pos.x} cy={pos.y} r={pos.r * 0.55} fill={meta.color} opacity={active ? 0.5 : 0.25} />
                    <circle cx={pos.x} cy={pos.y} r={pos.r} fill="none" stroke={meta.color} strokeWidth={active ? 2 : 1} opacity={active ? 0.9 : 0.45} />
                    <text x={pos.x} y={pos.y + pos.r + 16} textAnchor="middle" fontSize="15" fontWeight="800" fill={active ? '#fff' : '#94a3b8'}>
                      {ar ? shortRegionName(meta.nameAr) : meta.nameEn}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {REGION_ORDER.map((key) => {
              const meta = RUNETERRA_REGIONS[key];
              if (!meta) return null;
              const active = key === activeRegion;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => selectRegion(key)}
                  aria-pressed={active}
                  className="px-3 py-1.5 rounded-full text-[11px] font-bold border transition-colors cursor-pointer"
                  style={{
                    borderColor: active ? meta.color : 'var(--border-subtle)',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    backgroundColor: active ? `${meta.color}26` : 'transparent',
                  }}
                >
                  {ar ? shortRegionName(meta.nameAr) : meta.nameEn}
                </button>
              );
            })}
          </div>
        </div>

        <div className="riot-panel p-5 space-y-4" style={{ borderTop: `3px solid ${region.color}` }}>
          <div className="space-y-1.5">
            <div className="text-[11px] font-black uppercase tracking-wider" style={{ color: 'var(--brand-gold)' }}>
              {ar ? 'العالم المختار' : 'Selected world'}
            </div>
            <h2 className="text-2xl font-black">{ar ? region.nameAr : region.nameEn}</h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {ar ? region.descAr : region.descEn}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border p-2.5 text-center" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}>
              <div className="text-lg font-black" style={{ color: 'var(--text-primary)' }}>{regionChamps.length}</div>
              <div className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>{ar ? 'بطل' : 'champions'}</div>
            </div>
            <div className="rounded-xl border p-2.5 text-center" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}>
              <div className="text-lg font-black" style={{ color: 'var(--text-primary)' }}>{world ? world.gallery.length : 0}</div>
              <div className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>{ar ? 'صورة' : 'artworks'}</div>
            </div>
            <div className="rounded-xl border p-2.5 text-center" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}>
              <div className="text-lg font-black" style={{ color: 'var(--text-primary)' }}>{world ? world.videos.length + world.stories.length : 0}</div>
              <div className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>{ar ? 'قصة وفيديو' : 'stories'}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => selectRegion(activeRegion, true)}
            className="w-full min-h-[42px] rounded-xl border text-xs font-extrabold cursor-pointer transition-colors hover:opacity-90"
            style={{ borderColor: `${region.color}88`, backgroundColor: `${region.color}1f`, color: 'var(--text-primary)' }}
          >
            {ar ? 'افتح تفاصيل العالم كاملة' : 'Open the full world page'}
          </button>
        </div>
      </section>

      {/* Selected region: full detail */}
      {world && (
        <section id="region-detail" className="space-y-4 scroll-mt-24">
          {/* Region hero banner */}
          <div className="relative overflow-hidden rounded-3xl border" style={{ borderColor: `${region.color}66` }}>
            <div className="relative h-56 sm:h-80">
              <img src={world.hero} alt={ar ? shortRegionName(region.nameAr) : region.nameEn} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(5,8,13,0.05) 0%, rgba(5,8,13,0.45) 50%, rgba(5,8,13,0.96) 100%)' }} />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-7 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black border text-white" style={{ borderColor: `${region.color}aa`, backgroundColor: 'rgba(5,8,13,0.6)' }}>
                  <MapPin className="w-3 h-3" style={{ color: region.color }} />
                  {ar ? 'عالم / منطقة' : 'World / Region'}
                </div>
                <h2 className="text-2xl sm:text-4xl font-black text-white">{ar ? region.nameAr : region.nameEn}</h2>
                <div className="text-xs sm:text-sm font-bold text-white/80" dir="ltr">
                  {region.nameEn} • {world.nameEn}
                </div>
              </div>
            </div>
          </div>

          {/* Story text */}
          <div className="riot-panel p-4 sm:p-6 space-y-4" style={{ borderTop: `3px solid ${region.color}` }}>
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-wider" style={{ color: 'var(--brand-gold)' }}>
                <BookOpen className="w-3.5 h-3.5" />
                {ar ? 'حكاية العالم' : 'The story of this world'}
              </div>
              <p className="text-sm leading-8" style={{ color: 'var(--text-primary)' }}>
                {ar ? world.overviewAr : world.overviewEn}
              </p>
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setShowOfficialText((v) => !v)}
                aria-expanded={showOfficialText}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-extrabold cursor-pointer transition-colors hover:opacity-90"
                style={{ borderColor: `${region.color}88`, backgroundColor: `${region.color}1a`, color: 'var(--text-primary)' }}
              >
                <BookOpen className="w-3.5 h-3.5" />
                {ar
                  ? showOfficialText
                    ? 'إخفاء النص الرسمي الكامل'
                    : 'اقرأ القصة الرسمية الكاملة من Riot'
                  : showOfficialText
                    ? 'Hide the full official text'
                    : 'Read the full official story from Riot'}
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showOfficialText ? 'rotate-180' : ''}`} />
              </button>
              {showOfficialText && (
                <div
                  className="rounded-2xl border p-4 sm:p-5 space-y-3 text-sm leading-8"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                >
                  <div className="text-[10px] font-black uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                    {ar ? 'النص الرسمي الكامل من موقع Universe بتاع Riot Games (بالإنجليزية)' : 'Official full text from Riot Games’ Universe'}
                  </div>
                  <div dir="ltr" lang="en" className="text-start space-y-3">
                    {world.overviewEn.split(/\n\n+/).map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Region artwork gallery */}
          {world.gallery.length > 0 && (
            <div className="riot-panel p-4 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-black flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
                  {ar ? `صور من ${shortRegionName(region.nameAr)}` : `Artwork from ${region.nameEn}`}
                </h3>
                <span className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                  {ar ? 'دوس على أي صورة تكبّرها' : 'Tap any image to enlarge'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {world.gallery.map((img, i) => (
                  <button
                    key={`${img.src}-${i}`}
                    type="button"
                    onClick={() => setLightbox(img)}
                    className="group text-start rounded-2xl border overflow-hidden cursor-pointer transition-all hover:-translate-y-0.5"
                    style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}
                  >
                    <span className="block relative aspect-[16/10] overflow-hidden">
                      <img
                        src={img.src}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </span>
                    <span className="block p-2.5 space-y-1">
                      <span className="block text-[11px] font-extrabold leading-tight" style={{ color: 'var(--text-primary)' }} dir="auto">
                        {img.title}
                      </span>
                      {img.description && (
                        <span className="block text-[10px] leading-relaxed line-clamp-2" style={{ color: 'var(--text-secondary)' }} dir="auto">
                          {img.description}
                        </span>
                      )}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Region champions */}
          <div className="riot-panel p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-black flex items-center gap-2">
                <Users className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
                {ar ? `أبطال ${shortRegionName(region.nameAr)}` : `Champions of ${region.nameEn}`}
                <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>({regionChamps.length})</span>
              </h3>
              <span className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                {ar ? 'دوس على أي بطل تقرأ قصته الكاملة من Riot' : 'Tap any champion to read their full Riot story'}
              </span>
            </div>
            {regionChamps.length > 0 ? (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5">
                {regionChamps.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveChampId(c.id)}
                    className="group flex flex-col items-center gap-1.5 p-2 rounded-2xl border cursor-pointer transition-all hover:-translate-y-0.5"
                    style={{ borderColor: activeChampId === c.id ? region.color : 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}
                  >
                    <span className="relative w-full aspect-square rounded-xl overflow-hidden">
                      <img
                        src={getChampSplash(c.id)}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 w-full h-full object-cover object-[50%_20%] transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute inset-x-0 bottom-0 h-1/2" style={{ background: 'linear-gradient(180deg, transparent, rgba(5,8,13,0.75))' }} />
                      <img src={getChampIcon(c.id)} alt="" loading="lazy" className="absolute bottom-1.5 start-1.5 w-7 h-7 rounded-lg border-2 object-cover" style={{ borderColor: `${region.color}cc` }} />
                    </span>
                    <span className="text-[11px] font-extrabold leading-tight text-center line-clamp-1" style={{ color: 'var(--text-primary)' }}>
                      {c.name}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {ar ? 'مفيش أبطال مرتبطين بالمنطقة دي مباشرة.' : 'No champions mapped to this region yet.'}
              </p>
            )}
          </div>

          {/* Stories & videos from Riot Universe */}
          {(world.videos.length > 0 || world.stories.length > 0) && (
            <div className="riot-panel p-4 sm:p-6 space-y-4">
              <h3 className="text-base sm:text-lg font-black flex items-center gap-2">
                <Play className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
                {ar ? 'قصص وفيديوهات من Riot' : 'Stories & videos from Riot'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[...world.videos.map((v) => ({ ...v, kind: 'video' as const, isComic: false })), ...world.stories.map((s) => ({ ...s, kind: 'story' as const, isComic: Boolean(s.isComic) }))].map((m, i) => (
                  <a
                    key={`${m.url}-${i}`}
                    href={m.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-stretch gap-3 rounded-2xl border overflow-hidden transition-all hover:-translate-y-0.5"
                    style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}
                  >
                    <span className="relative w-28 sm:w-36 shrink-0 overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)' }}>
                      {m.image ? (
                        <img src={m.image} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      ) : (
                        <span className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${region.color}55, var(--bg-surface))` }} />
                      )}
                      <span className="absolute inset-0 flex items-center justify-center" style={{ background: 'rgba(5,8,13,0.35)' }}>
                        <span className="w-9 h-9 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: `${region.color}cc` }}>
                          {m.kind === 'video' ? <Play className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}
                        </span>
                      </span>
                    </span>
                    <span className="min-w-0 flex-1 p-3 pe-3.5 space-y-1">
                      <span className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-wider" style={{ color: 'var(--brand-gold)' }}>
                        {m.kind === 'video' ? (ar ? 'فيديو' : 'Video') : m.isComic ? (ar ? 'قصة مصورة' : 'Comic') : ar ? 'قصة' : 'Story'}
                        <ExternalLink className="w-2.5 h-2.5" />
                      </span>
                      <span className="block text-xs font-extrabold leading-tight" style={{ color: 'var(--text-primary)' }} dir="auto">
                        {m.title}
                      </span>
                      {m.description && (
                        <span className="block text-[10px] leading-relaxed line-clamp-2" style={{ color: 'var(--text-secondary)' }} dir="auto">
                          {m.description}
                        </span>
                      )}
                    </span>
                  </a>
                ))}
              </div>
              <p className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                {ar ? 'القصص والفيديوهات بتفتح على موقع Universe الرسمي بتاع Riot Games في تاب جديد.' : 'Stories and videos open on Riot Games’ official Universe site in a new tab.'}
              </p>
            </div>
          )}
        </section>
      )}

      {/* Timeline */}
      <section className="riot-panel p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
          <h2 className="text-lg font-black">{ar ? 'الخط الزمني للقصة' : 'The Story Timeline'}</h2>
        </div>
        <div className="space-y-2">
          {RUNETERRA_TIMELINE.map((ev, i) => {
            const open = openEra === i;
            const details = ar ? ev.detailsAr : ev.detailsEn;
            return (
              <div key={ev.id} className="rounded-xl border overflow-hidden" style={{ borderColor: open ? 'var(--border-strong)' : 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}>
                <button type="button" onClick={() => setOpenEra(open ? -1 : i)} aria-expanded={open} className="w-full flex items-center justify-between gap-3 px-4 py-3 text-start cursor-pointer">
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: 'var(--brand-gold)' }} />
                    <span className="min-w-0">
                      <span className="block text-sm font-extrabold truncate">{ar ? ev.titleAr : ev.titleEn}</span>
                      <span className="block text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>{ar ? ev.eraAr : ev.eraEn}</span>
                    </span>
                  </span>
                  <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
                {open && (
                  <div className="px-4 pb-3 space-y-2">
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {ar ? ev.textAr : ev.textEn}
                    </p>
                    {details.length > 0 && (
                      <ul className="text-[11px] leading-relaxed space-y-1 list-disc ms-4" style={{ color: 'var(--text-secondary)' }}>
                        {details.map((d, idx) => (
                          <li key={idx}>{d}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <p className="text-[11px] leading-relaxed inline-flex items-start gap-1.5" style={{ color: 'var(--text-secondary)' }}>
          <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--brand-gold)' }} />
          {ar
            ? 'القصة بتتوسّع مع كل تحديث؛ افتح أي بطل من العوالم فوق عشان تقرأ قصته الكاملة وتشوف فيديوهاتها.'
            : 'The story keeps growing with every patch; open any champion from the worlds above to read their full lore.'}
        </p>
      </section>

      {/* Champion lore dialog */}
      {activeChamp && activeProfile && (
        <div
          className="fixed inset-0 z-[70] overflow-y-auto p-3 sm:p-6 flex items-start sm:items-center justify-center"
          style={{ backgroundColor: 'rgba(3,6,12,0.82)' }}
          role="dialog"
          aria-modal="true"
          aria-label={ar ? `قصة ${activeChamp.name}` : `${activeChamp.name} story`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveChampId(null);
          }}
        >
          <div
            className="w-full max-w-3xl rounded-3xl border overflow-hidden my-4"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
          >
            <div className="relative h-48 sm:h-64">
              <img src={getChampSplash(activeChamp.id)} alt={activeChamp.name} className="absolute inset-0 w-full h-full object-cover object-[50%_18%]" />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(5,8,13,0.1) 0%, rgba(5,8,13,0.55) 55%, var(--bg-surface) 100%)' }} />
              <button
                type="button"
                onClick={() => setActiveChampId(null)}
                aria-label={ar ? 'إغلاق قصة البطل' : 'Close champion story'}
                className="absolute top-3 end-3 w-10 h-10 rounded-full flex items-center justify-center border cursor-pointer text-white"
                style={{ backgroundColor: 'rgba(5,8,13,0.7)', borderColor: 'var(--border-strong)' }}
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end gap-3">
                <img src={getChampIcon(activeChamp.id)} alt="" className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 object-cover shrink-0" style={{ borderColor: `${activeProfile.region.color}cc` }} />
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-black border text-white" style={{ borderColor: `${activeProfile.region.color}aa`, backgroundColor: 'rgba(5,8,13,0.6)' }}>
                    <MapPin className="w-2.5 h-2.5" style={{ color: activeProfile.region.color }} />
                    {ar ? shortRegionName(activeProfile.region.nameAr) : activeProfile.region.nameEn}
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black leading-tight mt-1">{activeChamp.name}</h3>
                  <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                    {ar ? activeProfile.primaryRoleAr : activeProfile.primaryRoleEn}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-6 space-y-5">
              <p className="text-sm leading-7" style={{ color: 'var(--text-primary)' }}>
                {ar ? activeProfile.summaryAr : activeProfile.summaryEn}
              </p>

              <div className="space-y-2">
                <div className="text-[11px] font-black flex items-center gap-1.5" style={{ color: 'var(--brand-gold)' }}>
                  <BookOpen className="w-3.5 h-3.5" />
                  {ar ? 'القصة الكاملة من Riot' : 'Full lore from Riot'}
                </div>
                {fullLore && fullLore.id === activeChamp.id ? (
                  fullLore.loading ? (
                    <div className="flex items-center gap-2 text-xs font-bold py-4" style={{ color: 'var(--text-secondary)' }}>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {ar ? 'جاري تحميل القصة الكاملة...' : 'Loading the full story...'}
                    </div>
                  ) : fullLore.text ? (
                    <div
                      className="rounded-2xl border p-4 sm:p-5 text-sm leading-8 space-y-3"
                      style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
                      dir="auto"
                    >
                      {fullLore.text.split(/\n{2,}/).map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {ar ? 'تعذّر تحميل القصة دلوقتي، جرّب تاني.' : 'Could not load the story right now, try again.'}
                    </p>
                  )
                ) : null}
              </div>

              {activeProfile.allies.length > 0 && (
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1 text-[10px] font-black" style={{ color: '#34d399' }}>
                    <Users className="w-3 h-3" /> {ar ? 'حلفاء' : 'Allies'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeProfile.allies.map((id) => (
                      <button key={id} type="button" onClick={() => setActiveChampId(id)} className="inline-flex items-center gap-1.5 ps-1 pe-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer hover:opacity-85" style={{ borderColor: 'rgba(52,211,153,0.45)', backgroundColor: 'rgba(52,211,153,0.08)', color: 'var(--text-primary)' }}>
                        <img src={getChampIcon(id)} alt="" loading="lazy" className="w-5 h-5 rounded-full object-cover" />
                        {champName(id)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeProfile.rivals.length > 0 && (
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1 text-[10px] font-black" style={{ color: '#fb7185' }}>
                    <Swords className="w-3 h-3" /> {ar ? 'خصوم' : 'Rivals'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeProfile.rivals.map((id) => (
                      <button key={id} type="button" onClick={() => setActiveChampId(id)} className="inline-flex items-center gap-1.5 ps-1 pe-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer hover:opacity-85" style={{ borderColor: 'rgba(251,113,133,0.45)', backgroundColor: 'rgba(251,113,133,0.08)', color: 'var(--text-primary)' }}>
                        <img src={getChampIcon(id)} alt="" loading="lazy" className="w-5 h-5 rounded-full object-cover" />
                        {champName(id)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeVideos.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-black" style={{ color: 'var(--brand-gold)' }}>
                    {ar ? 'فيديوهات القصة' : 'Lore videos'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeVideos.slice(0, 4).map((v) => (
                      <a key={v.videoId} href={v.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}>
                        <Play className="w-3 h-3" style={{ color: 'var(--brand-gold)' }} />
                        {ar ? v.labelAr : v.labelEn}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <button
                  type="button"
                  onClick={() => navigateRoute(`/lol-pc/all/${activeChamp.id}`)}
                  className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl border text-xs font-extrabold cursor-pointer transition-colors hover:opacity-90"
                  style={{ borderColor: 'var(--brand-gold)', backgroundColor: 'rgba(200,170,110,0.16)', color: 'var(--text-primary)' }}
                >
                  {ar ? 'افتح صفحة البطل كاملة (مهارات وتجهيزات)' : 'Open the full champion page'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveChampId(null)}
                  className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl border text-xs font-extrabold cursor-pointer"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                >
                  {ar ? 'رجوع للعالم' : 'Back to the world'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Artwork lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[70] p-3 sm:p-8 flex items-center justify-center"
          style={{ backgroundColor: 'rgba(3,6,12,0.9)' }}
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title || (ar ? 'صورة من العالم' : 'World artwork')}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightbox(null);
          }}
        >
          <figure className="w-full max-w-4xl space-y-3">
            <div className="relative">
              <img src={lightbox.src} alt="" className="w-full max-h-[68vh] object-contain rounded-2xl border" style={{ borderColor: 'var(--border-strong)', backgroundColor: '#05080d' }} />
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label={ar ? 'إغلاق الصورة' : 'Close image'}
                className="absolute top-3 end-3 w-10 h-10 rounded-full flex items-center justify-center border cursor-pointer text-white"
                style={{ backgroundColor: 'rgba(5,8,13,0.75)', borderColor: 'var(--border-strong)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {(lightbox.title || lightbox.description) && (
              <figcaption className="rounded-2xl border p-3.5 space-y-1" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
                {lightbox.title && (
                  <div className="text-sm font-black" style={{ color: 'var(--text-primary)' }} dir="auto">
                    {lightbox.title}
                  </div>
                )}
                {lightbox.description && (
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }} dir="auto">
                    {lightbox.description}
                  </p>
                )}
                <div className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                  {ar ? 'صورة رسمية من موقع Universe بتاع Riot Games' : 'Official artwork from Riot Games’ Universe'}
                </div>
              </figcaption>
            )}
          </figure>
        </div>
      )}
    </div>
  );
};
