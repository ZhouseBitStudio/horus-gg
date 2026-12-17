import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Clock,
  Compass,
  Crown,
  ExternalLink,
  Globe2,
  Image as ImageIcon,
  Landmark,
  Loader2,
  MapPin,
  Play,
  Shield,
  Sparkles,
  Swords,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { getChampIcon, getChampSplash } from '../data/cdn';
import { RUNETERRA_REGIONS, getChampionLoreProfile } from '../data/championLoreData';
import { RUNETERRA_REGION_DETAILS, type RegionDetail } from '../data/runeterraRegionDetails';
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

const MAP_MARKERS = WORLD_ORDER.filter((id) => RUNETERRA_REGION_DETAILS[id]?.map);

const shortRegionName = (nameAr: string): string => nameAr.replace(/\s*\([^)]*\)\s*$/, '').trim();

/** Arabic counts take the dual and the plural: 1 بطل واحد, 2 بطلان, 3-10 أبطال. */
const champCountLabel = (ar: boolean, n: number): string => {
  if (!ar) return n === 1 ? '1 champion' : `${n} champions`;
  if (n === 1) return 'بطل واحد';
  if (n === 2) return 'بطلان';
  if (n >= 3 && n <= 10) return `${n} أبطال`;
  return `${n} بطل`;
};

const FACT_ICONS = [Crown, Globe2, Zap, Shield];

const RegionEmblem: React.FC<{
  id: string;
  detail?: RegionDetail;
  color: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  selected?: boolean;
}> = ({ id, detail, color, size = 'md', selected = false }) => {
  const dims = {
    sm: 'w-6 h-6 sm:w-9 sm:h-9',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20 sm:w-24 sm:h-24',
  }[size];
  return (
    <span
      className={`${dims} shrink-0 rounded-full overflow-hidden flex items-center justify-center border-2`}
      style={{
        borderColor: selected ? color : 'var(--border-strong)',
        backgroundColor: 'var(--bg-surface)',
        boxShadow: selected ? `0 0 0 3px ${color}33` : undefined,
      }}
    >
      {detail?.emblem ? (
        <img src={detail.emblem} alt="" loading="lazy" decoding="async" className="w-full h-full object-contain" />
      ) : (
        <span className="text-sm font-black" style={{ color }}>
          {shortRegionName(RUNETERRA_REGIONS[id]?.nameAr || id).slice(0, 1)}
        </span>
      )}
    </span>
  );
};

export const RuneterraLoreView: React.FC<RuneterraLoreViewProps> = ({ lang, allChampions, liveVersion }) => {
  const ar = lang !== 'en';
  const [activeRegion, setActiveRegion] = useState<string>(() => {
    const match = typeof window !== 'undefined' ? window.location.pathname.match(/^\/lore\/([a-z0-9-]+)\/?$/i) : null;
    const slug = match ? match[1].toLowerCase() : '';
    return slug && RUNETERRA_REGIONS[slug] ? slug : 'ionia';
  });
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
  const detail = RUNETERRA_REGION_DETAILS[activeRegion];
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

  const regionLabel = (id: string): string => {
    const meta = RUNETERRA_REGIONS[id];
    if (!meta) return id;
    return ar ? shortRegionName(meta.nameAr) : meta.nameEn;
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

  const scrollToId = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const startChamps = useMemo(() => {
    if (!detail) return [];
    return detail.startChampions
      .map((id) => allChampions.find((c) => c.id.toLowerCase() === id.toLowerCase()))
      .filter((c): c is DDragonChampionSummary => Boolean(c));
  }, [detail, allChampions]);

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
    fetchChampionDetail(liveVersion, activeChampId, lang).then((res) => {
      if (!alive) return;
      const text = res?.lore || '';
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
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = 'hidden';
    const focusDialog = window.requestAnimationFrame(() => {
      document.querySelector<HTMLElement>('[role="dialog"] button')?.focus();
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveChampId(null);
        setLightbox(null);
        return;
      }
      if (e.key === 'Tab') {
        const dialog = document.querySelector<HTMLElement>('[role="dialog"]');
        const focusable = dialog?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable?.length) {
          e.preventDefault();
          dialog?.focus();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && (document.activeElement === first || !dialog?.contains(document.activeElement))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !dialog?.contains(document.activeElement))) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.cancelAnimationFrame(focusDialog);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      previousFocus?.focus();
    };
  }, [dialogOpen]);

  const storyParagraphs = detail
    ? ar
      ? detail.summaryAr.split(/\n{2,}/).filter(Boolean)
      : [detail.summaryEn]
    : [];
  const officialParagraphs = world ? world.overviewEn.split(/\n{2,}/).filter(Boolean) : [];
  const mediaItems = world
    ? [
        ...world.videos.map((v) => ({ ...v, kind: 'video' as const, isComic: false })),
        ...world.stories.map((s) => ({ ...s, kind: 'story' as const, isComic: Boolean(s.isComic) })),
      ]
    : [];

  return (
    <div className="page-wrap flex flex-col py-6 sm:py-10 gap-7 sm:gap-10">
      {/* ───────────────────────── HERO ───────────────────────── */}
      <header className="relative order-0 overflow-hidden rounded-[28px] border min-h-[340px] sm:min-h-[390px] flex items-end" style={{ borderColor: 'var(--border-strong)' }}>
        <img
          src="/lore/official-map.jpg"
          alt={ar ? 'خريطة رونتيرا الرسمية من Riot Games' : 'The official Runeterra map from Riot Games'}
          className="absolute inset-0 w-full h-full object-cover scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,7,14,0.55) 0%, rgba(4,7,14,0.62) 42%, rgba(4,7,14,0.95) 100%)',
          }}
        />
        <div className="absolute -top-24 -end-16 w-80 h-80 rounded-full blur-3xl pointer-events-none" style={{ backgroundColor: 'rgba(200,170,110,0.22)' }} aria-hidden />
        <div className="relative w-full p-5 sm:p-10 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black border text-white"
              style={{ borderColor: 'rgba(200,170,110,0.7)', backgroundColor: 'rgba(5,8,13,0.55)' }}
            >
              <Globe2 className="w-3.5 h-3.5" style={{ color: 'var(--brand-gold)' }} />
              {ar ? 'عالم ليج أوف ليجيندز — القصة الكاملة' : 'The World of League of Legends — The Full Story'}
            </span>
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black border text-white"
              style={{ borderColor: 'rgba(255,255,255,0.2)', backgroundColor: 'rgba(5,8,13,0.55)' }}
            >
              <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--brand-gold)' }} />
              {ar ? 'الخريطة والصور من Riot Games الرسمية' : 'Official map and art from Riot Games'}
            </span>
          </div>
          <div className="max-w-3xl space-y-3">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.15]">
              {ar ? 'رونتيرا: القصة والعوالم' : 'Runeterra: Story & Worlds'}
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-white/85 max-w-2xl">
              {ar
                ? 'ابدأ من الخريطة الرسمية: اختار منطقة، وافتح حكايتها وأبطالها وأحداثها. وبعدها تنقّل بين بقية عوالم رونتيرا.'
                : 'Every world on its own: the official map, a plain-language story with full detail, key places, champions to start with, official artwork, and the videos and stories that tell its tale. Tap any region on the map or on the cards below.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { icon: <Globe2 className="w-3.5 h-3.5" />, label: ar ? `${WORLD_ORDER.length} عالم ومنطقة` : `${WORLD_ORDER.length} worlds & regions` },
              { icon: <Users className="w-3.5 h-3.5" />, label: allChampions.length ? (ar ? `${allChampions.length} بطل بقصصهم` : `${allChampions.length} champions`) : (ar ? 'جارٍ تحميل الأبطال…' : 'Loading champions…') },
              { icon: <ImageIcon className="w-3.5 h-3.5" />, label: ar ? `${totals.gallery} صورة رسمية` : `${totals.gallery} official artworks` },
              { icon: <Play className="w-3.5 h-3.5" />, label: ar ? `${totals.media} فيديو وقصة` : `${totals.media} videos & stories` },
            ].map((s, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border text-white"
                style={{ borderColor: 'rgba(255,255,255,0.16)', backgroundColor: 'rgba(5,8,13,0.55)' }}
              >
                <span style={{ color: 'var(--brand-gold)' }}>{s.icon}</span>
                {s.label}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => scrollToId('world-map')}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl text-sm font-black cursor-pointer transition-transform hover:-translate-y-0.5"
              style={{ backgroundColor: 'var(--brand-gold)', color: '#0b0d12' }}
            >
              <Compass className="w-4 h-4" />
              {ar ? 'استكشف الخريطة الرسمية' : 'Explore the official map'}
            </button>
            <button
              type="button"
              onClick={() => selectRegion(activeRegion, true)}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl text-sm font-black cursor-pointer border text-white transition-colors hover:bg-white/10"
              style={{ borderColor: 'rgba(255,255,255,0.25)', backgroundColor: 'rgba(5,8,13,0.45)' }}
            >
              <BookOpen className="w-4 h-4" />
              {ar ? `افتح ${regionLabel(activeRegion)}` : `Open ${regionLabel(activeRegion)}`}
            </button>
          </div>
        </div>
      </header>

      {/* ───────────────────────── WORLD PICKER ───────────────────────── */}
      <section className="order-2 space-y-3" aria-labelledby="worlds-heading">
        <div className="flex items-end justify-between gap-3 flex-wrap">
          <div>
            <h2 id="worlds-heading" className="text-xl sm:text-2xl font-black flex items-center gap-2">
              <Globe2 className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />
              {ar ? 'اختار عالمك' : 'Choose your world'}
            </h2>
            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
              {ar ? 'دوس على أي عالم عشان تفتح حكايته وأبطاله وصوره كاملة.' : 'Tap any world to open its story, champions and full gallery.'}
            </p>
          </div>
          <span className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
            {ar ? 'اسحب يمين وشمال على الموبايل ←' : 'Swipe on mobile →'}
          </span>
        </div>
        <div className="-mx-1 px-1 flex gap-2.5 overflow-x-auto pb-2 snap-x lg:grid lg:grid-cols-5 xl:grid-cols-7 lg:overflow-visible lg:pb-0">
          {WORLD_ORDER.map((key) => {
            const meta = RUNETERRA_REGIONS[key];
            const w = RUNETERRA_WORLD[key];
            const d = RUNETERRA_REGION_DETAILS[key];
            if (!meta || !w || !d) return null;
            const count = championsByRegion[key]?.length || 0;
            const active = key === activeRegion;
            return (
              <button
                key={key}
                type="button"
                onClick={() => selectRegion(key)}
                aria-pressed={active}
                className="group relative w-[150px] lg:w-auto shrink-0 snap-start aspect-[4/5] lg:aspect-[3/4] rounded-2xl overflow-hidden border text-start cursor-pointer transition-all hover:-translate-y-0.5"
                style={{
                  borderColor: active ? meta.color : 'var(--border-subtle)',
                  boxShadow: active ? `0 0 0 1px ${meta.color}, 0 14px 32px -20px ${meta.color}` : 'none',
                }}
              >
                <img
                  src={w.hero}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <span
                  className="absolute inset-0"
                  style={{ background: 'linear-gradient(180deg, rgba(5,8,13,0.05) 0%, rgba(5,8,13,0.35) 45%, rgba(5,8,13,0.96) 100%)' }}
                />
                <span className="absolute top-2 start-2 flex items-center gap-1.5">
                  <RegionEmblem id={key} detail={d} color={meta.color} size="sm" selected={active} />
                  {active && (
                    <span
                      className="px-1.5 py-0.5 rounded-full text-[8px] font-black text-white"
                      style={{ backgroundColor: 'rgba(5,8,13,0.82)', border: `1px solid ${meta.color}` }}
                    >
                      {ar ? 'مختار' : 'Selected'}
                    </span>
                  )}
                </span>
                <span className="absolute inset-x-0 bottom-0 p-2.5 space-y-0.5">
                  <span className="block text-sm font-black text-white leading-tight drop-shadow">
                    {ar ? shortRegionName(meta.nameAr) : meta.nameEn}
                  </span>
                  <span className="block text-[10px] font-bold text-white/70 truncate" dir="ltr">
                    {meta.nameEn}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-black text-white/85 pt-0.5">
                    <Users className="w-3 h-3" style={{ color: meta.color }} />
                    {count ? champCountLabel(ar, count) : allChampions.length ? (ar ? 'لا يوجد أبطال' : 'No champions') : (ar ? 'جارٍ التحميل…' : 'Loading…')}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ───────────────────────── OFFICIAL MAP + SELECTED SUMMARY ───────────────────────── */}
      <section id="world-map" className="order-1 grid grid-cols-1 xl:grid-cols-[minmax(0,1.18fr)_minmax(0,0.82fr)] gap-5 scroll-mt-24">
        <div className="riot-panel p-3 sm:p-4 space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="text-lg sm:text-xl font-black flex items-center gap-2">
                <Compass className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />
                {ar ? 'خريطة رونتيرا الرسمية' : 'The Official Runeterra Map'}
              </h2>
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {ar ? 'اختار نقطة على الخريطة عشان تفتح حكاية المنطقة وأبطالها وخطها الزمني.' : 'Choose a point on the map to open the region story, champions and timeline.'}
              </p>
            </div>
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black border shrink-0"
              style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-muted)', color: 'var(--brand-gold)' }}
            >
              <Sparkles className="w-3 h-3" />
              {ar ? 'رسمية من Riot Games' : 'Official Riot Games map'}
            </span>
          </div>

          <div
            className="relative w-full max-w-[620px] mx-auto aspect-square rounded-2xl overflow-hidden border"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: '#0b1720' }}
          >
            <img
              src="/lore/official-map.jpg"
              alt={ar ? 'خريطة رونتيرا الرسمية وعليها مواقع المناطق' : 'Official Runeterra map with region markers'}
              className="absolute inset-0 w-full h-full object-cover"
              loading="lazy"
              decoding="async"
            />
            {/* Soft vignette so emblems and labels stay readable */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgba(3,7,12,0.55) 100%)' }}
              aria-hidden
            />

            {MAP_MARKERS.map((key) => {
              const meta = RUNETERRA_REGIONS[key];
              const d = RUNETERRA_REGION_DETAILS[key];
              const pos = d?.map;
              if (!meta || !d || !pos) return null;
              const active = key === activeRegion;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => selectRegion(key, true)}
                  aria-pressed={active}
                  aria-label={ar ? `اختر ${shortRegionName(meta.nameAr)}` : `Select ${meta.nameEn}`}
                  title={ar ? shortRegionName(meta.nameAr) : meta.nameEn}
                  className="group absolute z-10 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center p-2 -m-2 sm:p-1.5 sm:-m-1.5 rounded-2xl cursor-pointer focus:outline-none"
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                >
                  <span className="relative flex items-center justify-center">
                    {active && (
                      <span
                        className="absolute inset-0 -m-1.5 rounded-full motion-safe:animate-ping opacity-50"
                        style={{ backgroundColor: meta.color }}
                        aria-hidden
                      />
                    )}
                    <span
                      className={`relative rounded-full transition-transform duration-200 group-hover:scale-110 group-focus-visible:scale-110 ${active ? 'scale-110' : ''}`}
                      style={{
                        boxShadow: active ? `0 0 0 2px #fff, 0 0 0 4px ${meta.color}` : `0 2px 10px rgba(0,0,0,0.65)`,
                        borderRadius: '9999px',
                      }}
                    >
                      <RegionEmblem id={key} detail={d} color={meta.color} size="sm" selected={active} />
                    </span>
                  </span>
                  <span
                    className={`mt-1 px-1.5 py-0.5 rounded-md text-[9px] sm:text-[10px] font-black whitespace-nowrap transition-opacity duration-150 pointer-events-none ${
                      active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                    }`}
                    style={{
                      backgroundColor: active ? meta.color : 'rgba(5,8,13,0.85)',
                      color: active ? '#fff' : '#fff',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.45)',
                    }}
                  >
                    {ar ? shortRegionName(meta.nameAr) : meta.nameEn}
                  </span>
                </button>
              );
            })}

            {/* Bandle City is not on the material map */}
            <button
              type="button"
              onClick={() => selectRegion('bandle', true)}
              aria-pressed={activeRegion === 'bandle'}
              className="absolute bottom-2.5 start-2.5 z-10 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[10px] font-black text-white cursor-pointer transition-colors hover:bg-black/70"
              style={{
                borderColor: activeRegion === 'bandle' ? RUNETERRA_REGIONS.bandle.color : 'rgba(255,255,255,0.28)',
                backgroundColor: 'rgba(5,8,13,0.62)',
              }}
            >
              <Sparkles className="w-3 h-3" style={{ color: RUNETERRA_REGIONS.bandle.color }} />
              {ar ? 'باندل سيتي — عالم خارج الخريطة' : 'Bandle City — off the map'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap text-[10px]" style={{ color: 'var(--text-secondary)' }}>
            <span className="inline-flex items-center gap-1.5 font-bold">
              <MapPin className="w-3 h-3" style={{ color: 'var(--brand-gold)' }} />
              {ar
                ? 'الخريطة الرسمية من Riot. اختار أي علامة لقراءة الحكاية بالعربي، أو استخدم قائمة العوالم أسفل الخريطة.'
                : 'Official map from Riot. Select any marker to read the Arabic story, or use the world list below.'}
            </span>
            <a
              href="https://map.leagueoflegends.com/en_US/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-black hover:underline"
              style={{ color: 'var(--brand-gold)' }}
            >
              {ar ? 'افتح الخريطة التفاعلية الرسمية' : 'Open the official interactive map'}
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Selected region summary */}
        <div
          className="riot-panel p-5 space-y-4 min-w-0 self-start xl:sticky xl:top-24"
          style={{ borderTop: `4px solid ${region.color}` }}
        >
          <div className="flex items-start gap-3">
            <RegionEmblem id={activeRegion} detail={detail} color={region.color} size="lg" selected />
            <div className="min-w-0 space-y-1">
              <div className="text-[10px] font-black uppercase tracking-wider" style={{ color: 'var(--brand-gold)' }}>
                {ar ? 'المنطقة المختارة' : 'Selected region'}
              </div>
              <h3 className="text-2xl font-black leading-tight">{ar ? region.nameAr : region.nameEn}</h3>
              <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }} dir="ltr">
                {region.nameEn}
              </div>
            </div>
          </div>
          {detail && (
            <p className="text-sm font-bold leading-relaxed" style={{ color: 'var(--text-primary)' }}>
              {ar ? detail.taglineAr : detail.taglineEn}
            </p>
          )}
          <p className="text-xs leading-relaxed line-clamp-5" style={{ color: 'var(--text-secondary)' }}>
            {ar ? detail?.summaryAr.split(/\n{2,}/)[0] : detail?.summaryEn}
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(!allChampions.length || regionChamps.length > 0) && (
              <div className="rounded-xl border p-2.5 text-center" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}>
                <div className="text-lg font-black">{allChampions.length ? regionChamps.length : '…'}</div>
                <div className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>{allChampions.length ? (ar ? 'بطل' : 'champions') : (ar ? 'جارٍ التحميل' : 'loading')}</div>
              </div>
            )}
            {(!world || world.gallery.length > 0) && (
              <div className="rounded-xl border p-2.5 text-center" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}>
                <div className="text-lg font-black">{world ? world.gallery.length : '…'}</div>
                <div className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>{ar ? 'صورة' : 'artworks'}</div>
              </div>
            )}
            {mediaItems.length > 0 && (
              <div className="rounded-xl border p-2.5 text-center" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}>
                <div className="text-lg font-black">{mediaItems.length}</div>
                <div className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>{ar ? 'قصة وفيديو' : 'stories'}</div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => selectRegion(activeRegion, true)}
            className="w-full min-h-[44px] rounded-xl border text-sm font-black cursor-pointer transition-colors hover:opacity-90 inline-flex items-center justify-center gap-2"
            style={{ borderColor: `${region.color}99`, backgroundColor: `${region.color}1f`, color: 'var(--text-primary)' }}
          >
            <BookOpen className="w-4 h-4" />
            {ar ? `افتح تفاصيل ${regionLabel(activeRegion)} كاملة` : `Open the full ${regionLabel(activeRegion)} page`}
          </button>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {WORLD_ORDER.filter((k) => k !== activeRegion).slice(0, 6).map((k) => {
              const m = RUNETERRA_REGIONS[k];
              if (!m) return null;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => selectRegion(k)}
                  className="px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer transition-colors hover:opacity-80"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                >
                  {regionLabel(k)}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───────────────────────── REGION DETAIL ───────────────────────── */}
      {world && detail && (
        <section id="region-detail" className="order-3 space-y-5 scroll-mt-24">
          {/* Region hero banner */}
          <div className="relative overflow-hidden rounded-[28px] border" style={{ borderColor: `${region.color}66` }}>
            <div className="relative h-[280px] sm:h-[360px]">
              <img
                src={world.hero}
                alt={ar ? shortRegionName(region.nameAr) : region.nameEn}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{ background: 'linear-gradient(180deg, rgba(5,8,13,0.12) 0%, rgba(5,8,13,0.5) 48%, rgba(5,8,13,0.96) 100%)' }}
              />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-7 flex items-end justify-between gap-4 flex-wrap">
                <div className="flex items-end gap-3 sm:gap-4 min-w-0">
                  <div className="hidden sm:block">
                    <RegionEmblem id={activeRegion} detail={detail} color={region.color} size="xl" selected />
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black border text-white"
                        style={{ borderColor: `${region.color}aa`, backgroundColor: 'rgba(5,8,13,0.62)' }}
                      >
                        <MapPin className="w-3 h-3" style={{ color: region.color }} />
                        {ar ? 'عالم / منطقة' : 'World / Region'}
                      </span>
                      {!detail.map && (
                        <span
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black border text-white"
                          style={{ borderColor: 'rgba(255,255,255,0.25)', backgroundColor: 'rgba(5,8,13,0.62)' }}
                        >
                          <Sparkles className="w-3 h-3" style={{ color: region.color }} />
                          {ar ? 'خارج الخريطة المادية' : 'Beyond the material map'}
                        </span>
                      )}
                    </div>
                    <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
                      {ar ? region.nameAr : region.nameEn}
                    </h2>
                    <div className="text-xs sm:text-sm font-bold text-white/75" dir={ar ? 'rtl' : 'ltr'}>
                      {ar
                        ? `حكاية من عالم رونتيرا · ${shortRegionName(region.nameAr)}`
                        : region.nameEn === world.nameEn
                        ? region.nameEn
                        : `${region.nameEn} • ${world.nameEn}`}
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-white/90 max-w-2xl leading-relaxed">
                      {ar ? detail.taglineAr : detail.taglineEn}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-black text-white" style={{ backgroundColor: 'rgba(5,8,13,0.62)', border: `1px solid ${region.color}88` }}>
                    <Users className="w-3.5 h-3.5" style={{ color: region.color }} />
                    {!allChampions.length
                      ? (ar ? 'جارٍ تحميل الأبطال…' : 'Loading champions…')
                      : regionChamps.length
                      ? champCountLabel(ar, regionChamps.length)
                      : (ar ? 'بدون أبطال بعد' : 'No champions yet')}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-black text-white" style={{ backgroundColor: 'rgba(5,8,13,0.62)', border: '1px solid rgba(255,255,255,0.2)' }}>
                    <ImageIcon className="w-3.5 h-3.5" style={{ color: 'var(--brand-gold)' }} />
                    {ar ? `${world.gallery.length} صورة` : `${world.gallery.length} artworks`}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick facts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {detail.facts.map((fact, i) => {
              const Icon = FACT_ICONS[i % FACT_ICONS.length];
              return (
                <div
                  key={i}
                  className="rounded-2xl border p-4 flex items-start gap-3"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                >
                  <span
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${region.color}1f`, color: region.color }}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[10px] font-black uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                      {ar ? fact.labelAr : fact.labelEn}
                    </span>
                    <span className="block text-sm font-extrabold leading-snug mt-0.5">{ar ? fact.valueAr : fact.valueEn}</span>
                  </span>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_330px] gap-5 items-start">
            <div className="space-y-5 min-w-0">
              {/* Story */}
              <article className="riot-panel p-5 sm:p-6 space-y-4" style={{ borderTop: `3px solid ${region.color}` }}>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="text-lg sm:text-xl font-black flex items-center gap-2">
                    <BookOpen className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />
                    {ar ? 'الحكاية بالتفصيل' : 'The story in detail'}
                  </h3>
                  <span
                    className="px-2.5 py-1 rounded-full text-[10px] font-black border"
                    style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                  >
                    {ar ? 'شرح مبسط + النص الرسمي' : 'Plain-language guide + official text'}
                  </span>
                </div>
                <div className="space-y-3.5">
                  {storyParagraphs.map((para, i) => (
                    <p key={i} className="text-sm sm:text-[15px] leading-8" style={{ color: 'var(--text-primary)' }}>
                      {para}
                    </p>
                  ))}
                </div>
                {ar && (
                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowOfficialText((v) => !v)}
                      aria-expanded={showOfficialText}
                      className="inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] rounded-xl border text-xs font-extrabold cursor-pointer transition-colors hover:opacity-90"
                      style={{ borderColor: `${region.color}88`, backgroundColor: `${region.color}1a`, color: 'var(--text-primary)' }}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      {showOfficialText ? 'إخفاء النص الرسمي الكامل' : 'اقرأ النص الرسمي الكامل من Riot (بالإنجليزية)'}
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showOfficialText ? 'rotate-180' : ''}`} />
                    </button>
                    {showOfficialText && (
                      <div
                        className="rounded-2xl border p-4 sm:p-5 space-y-3 text-sm leading-8"
                        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                      >
                        <div className="text-[10px] font-black uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                          Official full text from Riot Games’ Universe
                        </div>
                        <div dir="ltr" lang="en" className="text-start space-y-3">
                          {officialParagraphs.map((para, i) => (
                            <p key={i}>{para}</p>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {!ar && officialParagraphs.length > 1 && (
                  <div
                    className="rounded-2xl border p-4 sm:p-5 space-y-3 text-sm leading-8"
                    style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                  >
                    <div className="text-[10px] font-black uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                      Full official text from Riot Games’ Universe
                    </div>
                    {officialParagraphs.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                )}
              </article>

              {/* Key places */}
              {detail.places.length > 0 && (
                <article className="riot-panel p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-lg sm:text-xl font-black flex items-center gap-2">
                      <Landmark className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />
                      {ar ? 'أماكن لازم تعرفها' : 'Places to know'}
                    </h3>
                    <span className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                      {ar ? 'أهم المعالم والمواقع في المنطقة' : 'Key landmarks and locations'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {detail.places.map((place, i) => (
                      <div
                        key={i}
                        className="rounded-2xl border p-4 space-y-2"
                        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                            style={{ backgroundColor: `${region.color}22`, color: region.color }}
                          >
                            <MapPin className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-black leading-tight">{ar ? place.nameAr : place.nameEn}</div>
                            <div className="text-[10px] font-bold truncate" style={{ color: 'var(--text-secondary)' }} dir="ltr">
                              {place.nameEn}
                            </div>
                          </div>
                        </div>
                        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                          {ar ? place.descAr : place.descEn}
                        </p>
                      </div>
                    ))}
                  </div>
                </article>
              )}

              {/* Gallery */}
              {world.gallery.length > 0 && (
                <article className="riot-panel p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-lg sm:text-xl font-black flex items-center gap-2">
                      <ImageIcon className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />
                      {ar ? `صور رسمية من ${regionLabel(activeRegion)}` : `Official artwork from ${region.nameEn}`}
                      <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>({world.gallery.length})</span>
                    </h3>
                    <span className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                      {ar ? 'دوس على أي صورة تكبّرها وتقرأ وصفها' : 'Tap any image to enlarge and read its caption'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                    {world.gallery.map((img, i) => (
                      <button
                        key={`${img.src}-${i}`}
                        type="button"
                        onClick={() => setLightbox(img)}
                        className="group flex flex-col text-start rounded-2xl border overflow-hidden cursor-pointer transition-all hover:-translate-y-0.5"
                        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}
                      >
                        <span className="block relative aspect-[4/3] overflow-hidden">
                          <img
                            src={img.src}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: 'linear-gradient(180deg, transparent 40%, rgba(5,8,13,0.75) 100%)' }} />
                          <span className="absolute bottom-2 end-2 opacity-0 group-hover:opacity-100 transition-opacity w-8 h-8 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: 'rgba(5,8,13,0.7)' }}>
                            <ImageIcon className="w-3.5 h-3.5" />
                          </span>
                        </span>
                        <span className="block p-2.5 space-y-1 flex-1">
                          <span className="block text-[11px] font-extrabold leading-tight line-clamp-2" style={{ color: 'var(--text-primary)' }} dir="auto">
                            {img.title || img.gallery}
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
                </article>
              )}

              {/* Stories & videos */}
              {mediaItems.length > 0 && (
                <article className="riot-panel p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-lg sm:text-xl font-black flex items-center gap-2">
                      <Play className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />
                      {ar ? 'فيديوهات وقصص من Riot' : 'Stories & videos from Riot'}
                      <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>({mediaItems.length})</span>
                    </h3>
                    <span className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                      {ar ? 'بتفتح على موقع Universe الرسمي في تاب جديد' : 'Opens on Riot’s official Universe site in a new tab'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {mediaItems.map((m, i) => (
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
                            <img src={m.image} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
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
                          <span className="block text-xs font-extrabold leading-tight line-clamp-2" style={{ color: 'var(--text-primary)' }} dir="auto">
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
                </article>
              )}
            </div>

            {/* Sticky aside */}
            <div className="space-y-4 xl:sticky xl:top-24">
              {startChamps.length > 0 && (
                <div className="riot-panel p-4 space-y-3">
                  <div>
                    <h3 className="text-base font-black flex items-center gap-2">
                      <Sparkles className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
                      {ar ? 'ابدأ القصة من هنا' : 'Start the story here'}
                    </h3>
                    <p className="text-[11px] leading-relaxed mt-1" style={{ color: 'var(--text-secondary)' }}>
                      {ar ? detail.startReasonAr : detail.startReasonEn}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {startChamps.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setActiveChampId(c.id)}
                        className="group relative aspect-[4/5] rounded-xl overflow-hidden border text-start cursor-pointer transition-all hover:-translate-y-0.5"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        <img
                          src={getChampSplash(c.id)}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 w-full h-full object-cover object-[50%_18%] transition-transform duration-500 group-hover:scale-110"
                        />
                        <span className="absolute inset-0" style={{ background: 'linear-gradient(180deg, transparent 35%, rgba(5,8,13,0.92) 100%)' }} />
                        <span className="absolute inset-x-0 bottom-0 p-2 flex items-center gap-1.5">
                          <img src={getChampIcon(c.id)} alt="" loading="lazy" className="w-6 h-6 rounded-md border object-cover shrink-0" style={{ borderColor: `${region.color}cc` }} />
                          <span className="text-[11px] font-black text-white leading-tight truncate">{c.name}</span>
                        </span>
                        <span className="absolute top-1.5 end-1.5 w-6 h-6 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: `${region.color}cc` }}>
                          <BookOpen className="w-3 h-3" />
                        </span>
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                    {ar ? 'دوس على أي بطل تقرأ قصته الكاملة الرسمية.' : 'Tap a champion to read their full official story.'}
                  </p>
                </div>
              )}

              <div className="riot-panel p-4 space-y-3">
                <h3 className="text-base font-black flex items-center gap-2">
                  <Compass className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
                  {ar ? 'تنقل سريع' : 'Quick navigation'}
                </h3>
                <div className="space-y-1.5">
                  {[
                    { id: 'world-map', labelAr: 'الخريطة الرسمية', labelEn: 'Official map', icon: <Compass className="w-3.5 h-3.5" /> },
                    { id: 'region-detail', labelAr: `تفاصيل ${regionLabel(activeRegion)}`, labelEn: `${regionLabel(activeRegion)} details`, icon: <BookOpen className="w-3.5 h-3.5" /> },
                    { id: 'all-champions', labelAr: 'كل أبطال المنطقة', labelEn: 'All region champions', icon: <Users className="w-3.5 h-3.5" /> },
                    { id: 'timeline', labelAr: 'الخط الزمني للقصة', labelEn: 'Story timeline', icon: <Clock className="w-3.5 h-3.5" /> },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => scrollToId(item.id)}
                      className="w-full flex items-center gap-2 px-3 py-2.5 min-h-[40px] rounded-lg border text-xs font-bold cursor-pointer transition-colors hover:opacity-85"
                      style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
                    >
                      <span style={{ color: 'var(--brand-gold)' }}>{item.icon}</span>
                      {ar ? item.labelAr : item.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border p-4 space-y-2" style={{ borderColor: `${region.color}55`, backgroundColor: `${region.color}12` }}>
                <div className="inline-flex items-center gap-1.5 text-[10px] font-black" style={{ color: region.color }}>
                  <Shield className="w-3.5 h-3.5" />
                  {ar ? 'معلومة موثوقة' : 'Trusted info'}
                </div>
                <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {ar
                    ? 'الصور والنص الرسمي والقصص كلها متجمعة من موقع Universe الرسمي بتاع Riot Games، والشرح العربي مكتوب بأسلوب مبسط عشان الكل يفهم.'
                    : 'Artwork, official text and stories come from Riot Games’ Universe site; the plain-language explanations are written for newcomers.'}
                </p>
              <a
                href={`https://universe.leagueoflegends.com/en_US/region/${activeRegion === 'bandle' ? 'bandle-city' : activeRegion}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 text-xs font-black hover:underline"
                style={{ color: 'var(--brand-gold)' }}
              >
                {ar ? 'افتح مصدر Riot لهذه المنطقة' : 'Open Riot’s source for this region'}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              </div>
            </div>
          </div>

          {/* All region champions */}
          {regionChamps.length > 0 && (
            <article id="all-champions" className="riot-panel p-5 sm:p-6 space-y-4 scroll-mt-24">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="text-lg sm:text-xl font-black flex items-center gap-2">
                  <Users className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />
                  {ar ? `كل أبطال ${regionLabel(activeRegion)}` : `All champions of ${region.nameEn}`}
                  <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>({regionChamps.length})</span>
                </h3>
                <span className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                  {ar ? 'دوس على أي بطل تقرأ قصته الكاملة من Riot' : 'Tap any champion to read their full Riot story'}
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-2.5">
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
                        className="absolute inset-0 w-full h-full object-cover object-[50%_20%] transition-transform duration-500 group-hover:scale-110"
                      />
                      <span className="absolute inset-x-0 bottom-0 h-1/2" style={{ background: 'linear-gradient(180deg, transparent, rgba(5,8,13,0.78))' }} />
                      <img src={getChampIcon(c.id)} alt="" loading="lazy" className="absolute bottom-1.5 start-1.5 w-7 h-7 rounded-lg border-2 object-cover" style={{ borderColor: `${region.color}cc` }} />
                    </span>
                    <span className="text-[11px] font-extrabold leading-tight text-center line-clamp-1 w-full" style={{ color: 'var(--text-primary)' }}>
                      {c.name}
                    </span>
                  </button>
                ))}
              </div>
            </article>
          )}
        </section>
      )}

      {/* ───────────────────────── TIMELINE ───────────────────────── */}
      <section id="timeline" className="order-4 riot-panel p-5 sm:p-6 space-y-5 scroll-mt-24">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h2 className="text-xl sm:text-2xl font-black flex items-center gap-2">
              <Clock className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />
              {ar ? 'تاريخ رونتيرا في محطات' : 'Runeterra’s story in eras'}
            </h2>
            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
              {ar ? 'افتح كل محطة واقرأ الحكاية بالتدريج. الترتيب سردي تقريبي لأن عالم رونتيرا لا يحدد تاريخاً دقيقاً لكل حدث.' : 'Open each chapter to follow the story. The order is approximate because Runeterra has no exact date for every event.'}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black border" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
            <Swords className="w-3 h-3" style={{ color: 'var(--brand-gold)' }} />
            {ar ? `${RUNETERRA_TIMELINE.length} محطات أساسية` : `${RUNETERRA_TIMELINE.length} key eras`}
          </span>
        </div>
        <div className="relative space-y-2.5">
          <div className="absolute top-2 bottom-2 start-[15px] w-px" style={{ backgroundColor: 'var(--border-subtle)' }} aria-hidden />
          {RUNETERRA_TIMELINE.map((ev, i) => {
            const open = openEra === i;
            const details = ar ? ev.detailsAr : ev.detailsEn;
            return (
              <div key={ev.id} className="relative ps-10">
                <span
                  className="absolute start-0 top-3 w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black border-2 z-10"
                  style={{
                    backgroundColor: open ? 'var(--brand-gold)' : 'var(--bg-surface)',
                    borderColor: open ? 'var(--brand-gold)' : 'var(--border-strong)',
                    color: open ? '#0b0d12' : 'var(--text-secondary)',
                  }}
                >
                  {i + 1}
                </span>
                <div
                  className="rounded-xl border overflow-hidden"
                  style={{ borderColor: open ? 'var(--border-strong)' : 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenEra(open ? -1 : i)}
                    aria-expanded={open}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 text-start cursor-pointer"
                  >
                    <span className="min-w-0">
                      <span className="block text-[10px] font-black uppercase tracking-wider" style={{ color: 'var(--brand-gold)' }}>
                        {ar ? ev.eraAr : ev.eraEn}
                      </span>
                      <span className="block text-sm font-extrabold truncate">{ar ? ev.titleAr : ev.titleEn}</span>
                    </span>
                    <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && (
                    <div className="px-4 pb-3.5 space-y-2">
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

      {/* ───────────────────────── CHAMPION LORE DIALOG ───────────────────────── */}
      {activeChamp && activeProfile && (
        <div
          className="fixed inset-0 z-[70] overflow-y-auto p-3 sm:p-6 flex items-start sm:items-center justify-center"
          style={{ backgroundColor: 'rgba(3,6,12,0.84)' }}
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
                      <button
                        key={id}
                        type="button"
                        onClick={() => setActiveChampId(id)}
                        className="inline-flex items-center gap-1.5 ps-1 pe-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer hover:opacity-85"
                        style={{ borderColor: 'rgba(52,211,153,0.45)', backgroundColor: 'rgba(52,211,153,0.08)', color: 'var(--text-primary)' }}
                      >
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
                      <button
                        key={id}
                        type="button"
                        onClick={() => setActiveChampId(id)}
                        className="inline-flex items-center gap-1.5 ps-1 pe-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer hover:opacity-85"
                        style={{ borderColor: 'rgba(251,113,133,0.45)', backgroundColor: 'rgba(251,113,133,0.08)', color: 'var(--text-primary)' }}
                      >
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
                      <a
                        key={v.videoId}
                        href={v.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border"
                        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
                      >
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
                  <Swords className="w-3.5 h-3.5" />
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

      {/* ───────────────────────── ARTWORK LIGHTBOX ───────────────────────── */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[70] p-3 sm:p-8 flex items-center justify-center"
          style={{ backgroundColor: 'rgba(3,6,12,0.92)' }}
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title || (ar ? 'صورة من العالم' : 'World artwork')}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightbox(null);
          }}
        >
          <figure className="w-full max-w-4xl space-y-3">
            <div className="relative">
              <img
                src={lightbox.src}
                alt=""
                className="w-full max-h-[68vh] object-contain rounded-2xl border"
                style={{ borderColor: 'var(--border-strong)', backgroundColor: '#05080d' }}
              />
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label={ar ? 'إغلاق الصورة' : 'Close image'}
                className="absolute top-3 end-3 w-10 h-10 rounded-full flex items-center justify-center border cursor-pointer text-white"
                style={{ backgroundColor: 'rgba(5,8,13,0.78)', borderColor: 'var(--border-strong)' }}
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
                  {ar ? `صورة رسمية من ${lightbox.gallery || 'World of Runeterra'} — Riot Games` : `Official artwork from ${lightbox.gallery || 'World of Runeterra'} — Riot Games`}
                </div>
              </figcaption>
            )}
          </figure>
        </div>
      )}
    </div>
  );
};
