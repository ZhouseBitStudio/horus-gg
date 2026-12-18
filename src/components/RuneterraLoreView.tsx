import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Clock,
  Compass,
  Copy,
  Crown,
  ExternalLink,
  Globe2,
  Image as ImageIcon,
  MapPin,
  Play,
  Shield,
  Sparkles,
  Swords,
  Users,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Search,
} from 'lucide-react';
import { getChampIcon, getChampSplash } from '../data/cdn';
import { RUNETERRA_REGIONS, getChampionLoreProfile } from '../data/championLoreData';
import { RUNETERRA_REGION_DETAILS, type RegionDetail } from '../data/runeterraRegionDetails';
import { RUNETERRA_TIMELINE } from '../data/runeterraTimeline';
import { RUNETERRA_WORLD, type WorldGalleryImage } from '../data/runeterraWorldData';
import { RUNETERRA_REGION_COPY } from '../data/runeterraRegionCopy';
import { CHAMPION_LORE_STORIES } from '../data/championLoreStories';
import { getArchiveChampionStories, getArchiveChampionStory, loreNamesMatch, normalizeLoreName, RUNETERRA_ARCHIVE_REGIONS, RUNETERRA_STORY_THREADS } from '../data/runeterraArchive';
import { CHAMPION_LORE_VIDEOS } from '../data/videoGuidesData';
import type { DDragonChampionSummary } from '../services/riotApi';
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

const LoreImage: React.FC<{ src: string; alt: string; className: string; style?: React.CSSProperties; fallback?: string }> = ({ src, alt, className, style, fallback }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (failed) {
    return <span aria-label={alt} role="img" className={`${className} grid place-items-center font-black`} style={{ ...style, background: 'linear-gradient(145deg, var(--bg-muted), var(--bg-surface))', color: 'var(--brand-gold)' }}>{fallback || '✦'}</span>;
  }
  return <img src={src} alt={alt} loading="lazy" decoding="async" className={className} style={style} onError={() => setFailed(true)} />;
};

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
        <LoreImage src={detail.emblem} alt="" className="w-full h-full object-contain" />
      ) : (
        <span className="text-sm font-black" style={{ color }}>
          {shortRegionName(RUNETERRA_REGIONS[id]?.nameAr || id).slice(0, 1)}
        </span>
      )}
    </span>
  );
};

export const RuneterraLoreView: React.FC<RuneterraLoreViewProps> = ({ lang, allChampions }) => {
  const ar = lang !== 'en';
  const [activeRegion, setActiveRegion] = useState<string>(() => {
    const path = typeof window !== 'undefined' ? window.location.pathname : '/lore';
    const slug = path.match(/^\/lore\/([a-z0-9-]+)\/?$/i)?.[1]?.toLowerCase();
    const storyId = path.match(/^\/lore\/champion\/([a-z0-9-]+)\/?$/i)?.[1];
    const storyChampion = allChampions.find((champ) => champ.id.toLowerCase() === storyId?.toLowerCase());
    return slug && RUNETERRA_REGIONS[slug]
      ? slug
      : storyChampion
      ? getChampionLoreProfile(storyChampion.id, storyChampion.tags || [], storyChampion.name).region.id
      : 'ionia';
  });
  const [activeChampId, setActiveChampId] = useState<string | null>(() => {
    const storyId = typeof window !== 'undefined' ? window.location.pathname.match(/^\/lore\/champion\/([a-z0-9-]+)\/?$/i)?.[1] : null;
    return allChampions.find((champ) => champ.id.toLowerCase() === storyId?.toLowerCase())?.id || null;
  });
  const [storyReturnPath, setStoryReturnPath] = useState<string>(() => {
    const path = typeof window !== 'undefined' ? window.location.pathname : '/lore';
    return /^\/lore\/[a-z0-9-]+\/?$/i.test(path) ? path : '/lore';
  });
  const [openEra, setOpenEra] = useState<number>(0);
  const [lightbox, setLightbox] = useState<WorldGalleryImage | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const [storyQuery, setStoryQuery] = useState('');
  const [mapZoom, setMapZoom] = useState(1);
  const [mapPan, setMapPan] = useState({ x: 0, y: 0 });
  const [isMapDragging, setIsMapDragging] = useState(false);
  const storyOpenedFromPage = useRef(false);
  const mapDrag = useRef<{ pointerId: number; x: number; y: number; panX: number; panY: number } | null>(null);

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

  const region = RUNETERRA_REGIONS[activeRegion] || RUNETERRA_REGIONS.runeterra;
  const detail = RUNETERRA_REGION_DETAILS[activeRegion];
  const world = RUNETERRA_WORLD[activeRegion];
  const regionChamps = championsByRegion[activeRegion] || [];
  const activeChamp = activeChampId ? allChampions.find((c) => c.id === activeChampId) || null : null;
  const activeProfile = activeChamp
    ? getChampionLoreProfile(activeChamp.id, activeChamp.tags || [], activeChamp.name)
    : null;
  const activeVideos = activeChamp ? CHAMPION_LORE_VIDEOS[activeChamp.id] || [] : [];
  const activeArchiveStory = activeChamp ? getArchiveChampionStory(activeChamp.id, activeChamp.name) : undefined;
  const archiveStoriesForRegion = getArchiveChampionStories(activeRegion);
  const archiveStoriesForSearch = useMemo(() => {
    const query = normalizeLoreName(storyQuery.trim());
    if (query.length < 2) return [];
    return getArchiveChampionStories().filter((story) =>
      [story.id, story.nameAr, story.titleAr, story.epithetAr].some((value) => normalizeLoreName(value).includes(query))
    ).slice(0, 10);
  }, [storyQuery]);
  const archiveRegionSearch = useMemo(() => {
    const query = normalizeLoreName(storyQuery.trim());
    if (query.length < 2) return [];
    return Object.keys(RUNETERRA_ARCHIVE_REGIONS).filter((id) => {
      const meta = RUNETERRA_REGIONS[id];
      const display = meta ? [meta.nameAr, meta.nameEn] : id === 'runeterrans' ? ['المستقلون', 'العابرون', 'Runeterrans'] : [];
      return [id, ...display].some((value) => normalizeLoreName(value).includes(query));
    }).slice(0, 4);
  }, [storyQuery]);
  const regionStoryChampions = useMemo(() => archiveStoriesForRegion.map((story) => {
    return { story, champion: allChampions.find((champion) => loreNamesMatch(story.id, champion.id, champion.name)) };
  }).filter((item): item is { story: (typeof archiveStoriesForRegion)[number]; champion: DDragonChampionSummary } => Boolean(item.champion)), [archiveStoriesForRegion, allChampions]);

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
    if (!RUNETERRA_REGIONS[key]) return;
    setActiveRegion(key);
    setActiveChampId(null);
    navigateRoute(`/lore/${key}`);
    if (scroll) {
      window.setTimeout(() => {
        document.getElementById('region-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const openChampionStory = (championId: string) => {
    const champion = allChampions.find((item) => item.id.toLowerCase() === championId.toLowerCase());
    if (!champion) return;
    setStoryReturnPath(`/lore/${activeRegion}`);
    setActiveRegion(getChampionLoreProfile(champion.id, champion.tags || [], champion.name).region.id);
    setActiveChampId(champion.id);
    storyOpenedFromPage.current = true;
    navigateRoute(`/lore/champion/${encodeURIComponent(champion.id)}`);
  };

  const closeChampionStory = () => {
    setActiveChampId(null);
    if (storyOpenedFromPage.current) {
      storyOpenedFromPage.current = false;
      window.history.back();
    } else {
      navigateRoute(storyReturnPath, true);
    }
  };

  useEffect(() => {
    const syncLoreRoute = () => {
      const path = window.location.pathname;
      const storyId = path.match(/^\/lore\/champion\/([a-z0-9-]+)\/?$/i)?.[1];
      const storyChampion = allChampions.find((champ) => champ.id.toLowerCase() === storyId?.toLowerCase());
      if (storyChampion) {
        const regionId = getChampionLoreProfile(storyChampion.id, storyChampion.tags || [], storyChampion.name).region.id;
        setActiveChampId(storyChampion.id);
        setActiveRegion(regionId);
        setStoryReturnPath(`/lore/${regionId}`);
        return;
      }
      setActiveChampId(null);
      storyOpenedFromPage.current = false;
      const slug = path.match(/^\/lore\/([a-z0-9-]+)\/?$/i)?.[1]?.toLowerCase();
      if (slug && RUNETERRA_REGIONS[slug]) setActiveRegion(slug);
      else if (/^\/lore\/?$/i.test(path)) setActiveRegion('ionia');
    };
    syncLoreRoute();
    window.addEventListener('popstate', syncLoreRoute);
    return () => window.removeEventListener('popstate', syncLoreRoute);
  }, [allChampions]);

  const resetMap = () => { setMapZoom(1); setMapPan({ x: 0, y: 0 }); };
  const zoomMap = (delta: number) => {
    const next = Math.max(1, Math.min(3, Number((mapZoom + delta).toFixed(2))));
    setMapZoom(next);
    if (next === 1) setMapPan({ x: 0, y: 0 });
  };
  const handleMapPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.target instanceof HTMLElement && event.target.closest('button')) return;
    if (mapZoom <= 1) return;
    mapDrag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, panX: mapPan.x, panY: mapPan.y };
    setIsMapDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const handleMapPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = mapDrag.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    setMapPan({ x: drag.panX + event.clientX - drag.x, y: drag.panY + event.clientY - drag.y });
  };
  const handleMapPointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (mapDrag.current?.pointerId === event.pointerId) {
      mapDrag.current = null;
      setIsMapDragging(false);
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
        if (activeChampId) closeChampionStory();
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

  const storyCopy = RUNETERRA_REGION_COPY[activeRegion];
  const storySections = storyCopy
    ? [
        { id: 'place', titleAr: 'المكان', titleEn: 'The place', copy: storyCopy.place },
        { id: 'people', titleAr: 'الناس', titleEn: 'The people', copy: storyCopy.people },
        { id: 'wound', titleAr: 'الجرح', titleEn: 'The wound', copy: storyCopy.wound },
      ]
    : [];
  const nextRegionId = WORLD_ORDER[(WORLD_ORDER.indexOf(activeRegion) + 1) % WORLD_ORDER.length];
  const nextRegion = RUNETERRA_REGIONS[nextRegionId];
  const mediaItems = world
    ? [
        ...world.videos.map((v) => ({ ...v, kind: 'video' as const, isComic: false })),
        ...world.stories.map((s) => ({ ...s, kind: 'story' as const, isComic: Boolean(s.isComic) })),
      ]
    : [];

  return (
    <div className="page-wrap flex flex-col py-6 sm:py-10 gap-7 sm:gap-10">
      {/* ───────────────────────── HERO ───────────────────────── */}
      <header className="relative order-0 rounded-[28px] border p-6 sm:p-9 space-y-3" style={{ borderColor: 'var(--border-strong)', background: 'linear-gradient(130deg, var(--bg-surface), var(--bg-muted))' }}>
        <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
          {ar ? 'رونتيرا عالم تتقاطع فيه الممالك والسحر وأسرار لم تُحل.' : 'Runeterra is a world of kingdoms, magic and mysteries still unsolved.'}
        </h1>
        <p className="text-sm sm:text-base leading-relaxed max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
          {ar ? 'اختار مكان على الخريطة، واكتشف حكايته وأبطاله، وبعدها كمّل للمنطقة اللي بعدها.' : 'Choose a place on the map to meet its people, discover its story and follow the path onward.'}
        </p>
        <button type="button" onClick={() => scrollToId('world-map')} className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl text-sm font-black cursor-pointer" style={{ backgroundColor: 'var(--brand-gold)', color: '#0b0d12' }}>
          <Compass className="w-4 h-4" />{ar ? 'ابدأ من الخريطة' : 'Start from the map'}
        </button>
        <div className="relative w-full max-w-2xl pt-1">
          <label className="relative block">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
            <input
              value={storyQuery}
              onChange={(event) => setStoryQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter') return;
                const firstStory = archiveStoriesForSearch[0];
                const champ = firstStory && allChampions.find((item) => loreNamesMatch(firstStory.id, item.id, item.name));
                if (champ) openChampionStory(champ.id);
                else if (archiveRegionSearch[0] && archiveRegionSearch[0] !== 'runeterrans') selectRegion(archiveRegionSearch[0], true);
                else if (archiveRegionSearch[0] === 'runeterrans') scrollToId('independent-stories');
              }}
              placeholder={ar ? 'دور على منطقة أو بطل أو حكاية…' : 'Search for a region, champion or story…'}
              aria-label={ar ? 'ابحث في قصص رونتيرا' : 'Search Runeterra stories'}
              className="w-full min-h-12 rounded-2xl border ps-10 pe-4 text-sm outline-none focus:ring-2"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            />
          </label>
          {storyQuery.trim().length >= 2 && (
            <div className="absolute z-40 top-full inset-x-0 mt-2 rounded-2xl border p-2 shadow-2xl max-h-[55vh] overflow-y-auto" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}>
              {archiveRegionSearch.map((id) => {
                const meta = RUNETERRA_REGIONS[id];
                return (
                  <button key={id} type="button" onClick={() => { setStoryQuery(''); id === 'runeterrans' ? scrollToId('independent-stories') : selectRegion(id, true); }} className="w-full text-start flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 cursor-pointer">
                    <RegionEmblem id={id} detail={RUNETERRA_REGION_DETAILS[id]} color={meta?.color || '#94a3b8'} size="sm" />
                    <span className="min-w-0"><span className="block text-sm font-black">{meta ? (ar ? shortRegionName(meta.nameAr) : meta.nameEn) : (ar ? 'المستقلون' : 'Runeterrans')}</span><span className="block text-[10px]" style={{ color: 'var(--text-secondary)' }}>{ar ? 'حكايات وأبطال' : 'Stories and champions'}</span></span>
                  </button>
                );
              })}
              {archiveStoriesForSearch.map((story) => {
                const champion = allChampions.find((item) => loreNamesMatch(story.id, item.id, item.name));
                if (!champion) return null;
                const storyRegion = RUNETERRA_REGIONS[story.regionId];
                return (
                  <button key={`${story.regionId}-${story.id}`} type="button" onClick={() => { setStoryQuery(''); openChampionStory(champion.id); }} className="w-full text-start flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 cursor-pointer">
                    <LoreImage src={getChampIcon(champion.id)} alt="" className="w-10 h-10 rounded-xl object-cover shrink-0 border" style={{ borderColor: 'var(--border-subtle)' }} fallback={champion.name.slice(0, 1)} />
                    <span className="min-w-0 flex-1"><span className="block text-sm font-black truncate">{story.nameAr}</span><span className="block text-[10px] truncate" style={{ color: 'var(--text-secondary)' }}>{story.titleAr} · {storyRegion ? (ar ? shortRegionName(storyRegion.nameAr) : storyRegion.nameEn) : (ar ? 'المستقلون' : 'Runeterrans')}</span></span>
                    <BookOpen className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-gold)' }} />
                  </button>
                );
              })}
              {!archiveRegionSearch.length && !archiveStoriesForSearch.some((story) => allChampions.some((champion) => loreNamesMatch(story.id, champion.id, champion.name))) && <p className="p-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{ar ? 'ملقتش نتيجة. جرّب الاسم العربي أو الإنجليزي.' : 'No results. Try the Arabic or English name.'}</p>}
            </div>
          )}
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
            const count = getArchiveChampionStories(key).length || championsByRegion[key]?.length || 0;
            const active = key === activeRegion;
            return (
              <button
                key={key}
                type="button"
                onClick={() => selectRegion(key, true)}
                aria-pressed={active}
                className="group relative w-[150px] lg:w-auto shrink-0 snap-start aspect-[4/5] lg:aspect-[3/4] rounded-2xl overflow-hidden border text-start cursor-pointer transition-all hover:-translate-y-0.5"
                style={{
                  borderColor: active ? meta.color : 'var(--border-subtle)',
                  boxShadow: active ? `0 0 0 1px ${meta.color}, 0 14px 32px -20px ${meta.color}` : 'none',
                }}
              >
                <LoreImage src={w.hero} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" fallback={shortRegionName(meta.nameAr).slice(0, 1)} />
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
                {ar ? 'خريطة رونتيرا' : 'Map of Runeterra'}
              </h2>
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {ar ? 'اختار منطقة. كبّر الخريطة بعجلة الماوس أو بالضغطتين، واسحبها بعد التكبير.' : 'Choose a region. Zoom with the mouse wheel or double-click, then drag to explore.'}
              </p>
            </div>
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black border shrink-0"
              style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-muted)', color: 'var(--brand-gold)' }}
            >
              <Sparkles className="w-3 h-3" />
              {ar ? '١٣ منطقة' : '13 regions'}
            </span>
          </div>

          <div
            className="relative -mx-3 sm:mx-auto w-[calc(100%+1.5rem)] sm:w-full max-w-[820px] aspect-square rounded-none sm:rounded-2xl overflow-hidden border touch-none select-none"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: '#0b1720', cursor: mapZoom > 1 ? (isMapDragging ? 'grabbing' : 'grab') : 'default' }}
            onWheel={(event) => { event.preventDefault(); zoomMap(event.deltaY < 0 ? 0.2 : -0.2); }}
            onDoubleClick={(event) => { if (!(event.target instanceof HTMLElement) || !event.target.closest('button')) zoomMap(mapZoom > 1 ? -2 : 1); }}
            onPointerDown={handleMapPointerDown}
            onPointerMove={handleMapPointerMove}
            onPointerUp={handleMapPointerEnd}
            onPointerCancel={handleMapPointerEnd}
          >
            <div className="absolute inset-0 origin-center" style={{ transform: `translate(${mapPan.x}px, ${mapPan.y}px) scale(${mapZoom})`, transition: isMapDragging ? 'none' : 'transform 140ms ease-out' }}>
            <LoreImage src="/lore/official-map.jpg" alt={ar ? 'خريطة رونتيرا ومواقع المناطق' : 'Map of Runeterra and its regions'} className="absolute inset-0 w-full h-full object-contain" fallback={ar ? 'خريطة رونتيرا' : 'Runeterra'} />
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
                        className="absolute inset-0 -m-1.5 rounded-full opacity-35"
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
                    className="mt-1 px-1.5 py-0.5 rounded-md text-[9px] sm:text-[10px] font-black whitespace-nowrap pointer-events-none"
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
            <div className="absolute top-2 end-2 z-20 flex gap-1.5">
              <button type="button" onClick={() => zoomMap(0.35)} aria-label={ar ? 'تكبير الخريطة' : 'Zoom in'} className="w-10 h-10 rounded-xl border grid place-items-center text-white cursor-pointer" style={{ borderColor: 'rgba(255,255,255,.3)', backgroundColor: 'rgba(5,8,13,.78)' }}><ZoomIn className="w-4 h-4" /></button>
              <button type="button" onClick={() => zoomMap(-0.35)} aria-label={ar ? 'تصغير الخريطة' : 'Zoom out'} className="w-10 h-10 rounded-xl border grid place-items-center text-white cursor-pointer" style={{ borderColor: 'rgba(255,255,255,.3)', backgroundColor: 'rgba(5,8,13,.78)' }}><ZoomOut className="w-4 h-4" /></button>
              <button type="button" onClick={resetMap} aria-label={ar ? 'إعادة ضبط الخريطة' : 'Reset map'} className="w-10 h-10 rounded-xl border grid place-items-center text-white cursor-pointer" style={{ borderColor: 'rgba(255,255,255,.3)', backgroundColor: 'rgba(5,8,13,.78)' }}><RotateCcw className="w-4 h-4" /></button>
            </div>
          </div>

          <div className="text-[10px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            <MapPin className="w-3 h-3 inline me-1" style={{ color: 'var(--brand-gold)' }} />
            {ar ? 'اختار أي علامة لفتح المنطقة، أو استخدم قائمة المناطق أسفل الخريطة.' : 'Select any marker or use the region list below the map.'}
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
              {ar ? storyCopy?.place.ar : storyCopy?.place.en}
            </p>
          )}
          <button type="button" onClick={() => { void navigator.clipboard?.writeText(window.location.href).then(() => { setLinkCopied(true); window.setTimeout(() => setLinkCopied(false), 1800); }).catch(() => {}); }} className="inline-flex items-center gap-2 min-h-10 px-3 rounded-xl border text-xs font-bold cursor-pointer" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}>
            <Copy className="w-3.5 h-3.5" />{linkCopied ? (ar ? 'تم نسخ الرابط' : 'Link copied') : (ar ? 'انسخ رابط المنطقة' : 'Copy region link')}
          </button>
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
                  onClick={() => selectRegion(k, true)}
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
              <LoreImage src={world.hero} alt={ar ? shortRegionName(region.nameAr) : region.nameEn} className="absolute inset-0 w-full h-full object-cover" fallback={ar ? shortRegionName(region.nameAr).slice(0, 1) : region.nameEn.slice(0, 1)} />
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
                      : (regionStoryChampions.length || regionChamps.length)
                      ? champCountLabel(ar, regionStoryChampions.length || regionChamps.length)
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
              <article className="riot-panel p-5 sm:p-6 space-y-5" style={{ borderTop: `3px solid ${region.color}` }}>
                <h3 className="text-lg sm:text-xl font-black flex items-center gap-2">
                  <BookOpen className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />
                  {ar ? `حكاية ${regionLabel(activeRegion)} بالتفصيل` : `${region.nameEn}: the story in detail`}
                </h3>
                <div className="max-w-4xl space-y-4">
                  {(ar ? detail.summaryAr : detail.summaryEn).split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => (
                    <p key={index} className="text-sm sm:text-base leading-8 whitespace-pre-line" style={{ color: 'var(--text-primary)' }}>{paragraph}</p>
                  ))}
                </div>
                <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--border-subtle)' }}>
                  <h4 className="text-sm sm:text-base font-black" style={{ color: 'var(--brand-gold)' }}>{ar ? 'اقرأ المنطقة من ثلاث زوايا' : 'Read the region from three angles'}</h4>
                <div className="space-y-3">
                  {storySections.map((section, i) => (
                    <section key={section.id} className="rounded-2xl border p-4 sm:p-5 flex gap-3 sm:gap-4" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}>
                      <span className="w-8 h-8 rounded-full text-sm font-black grid place-items-center shrink-0" style={{ backgroundColor: `${region.color}22`, color: region.color }}>{i + 1}</span>
                      <div className="space-y-2 min-w-0">
                        <h4 className="text-base font-black">{ar ? section.titleAr : section.titleEn}</h4>
                        <p className="text-sm sm:text-base leading-8 whitespace-pre-line" style={{ color: 'var(--text-primary)' }}>{ar ? section.copy.ar : section.copy.en}</p>
                      </div>
                    </section>
                  ))}
                </div>
                </div>
              </article>

              {world.gallery.length > 0 && (
                <article className="riot-panel p-5 sm:p-6 space-y-4">
                  <h3 className="text-lg sm:text-xl font-black flex items-center gap-2"><ImageIcon className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />{ar ? `معرض ${regionLabel(activeRegion)}` : `${region.nameEn} gallery`}</h3>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                    {world.gallery.map((img, i) => (
                      <button key={`${img.src}-${i}`} type="button" onClick={() => setLightbox(img)} aria-label={ar ? `مشهد ${i + 1} من ${regionLabel(activeRegion)}` : `Scene ${i + 1} from ${region.nameEn}`} className="group rounded-2xl border overflow-hidden text-start cursor-pointer" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}>
                        <span className="block relative aspect-[4/3] overflow-hidden"><LoreImage src={img.src} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" /></span>
                        <span className="block p-2.5 text-[11px] font-extrabold" style={{ color: 'var(--text-primary)' }}>{ar ? `مشهد ${i + 1} من ${regionLabel(activeRegion)}` : `Scene ${i + 1} · ${region.nameEn}`}</span>
                      </button>
                    ))}
                  </div>
                </article>
              )}

              {mediaItems.length > 0 && (
                <article className="riot-panel p-5 sm:p-6 space-y-4">
                  <h3 className="text-lg sm:text-xl font-black flex items-center gap-2"><Play className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />{ar ? 'قصص ومقاطع' : 'Stories and videos'}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {mediaItems.map((item, i) => (
                      <a key={`${item.url}-${i}`} href={item.url} target="_blank" rel="noopener noreferrer" className="group flex items-stretch gap-3 rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}>
                        <span className="relative w-28 sm:w-36 shrink-0 overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)' }}>{item.image ? <LoreImage src={item.image} alt="" className="absolute inset-0 w-full h-full object-cover" /> : <span className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${region.color}55, var(--bg-surface))` }} />}<span className="absolute inset-0 grid place-items-center" style={{ background: 'rgba(5,8,13,.25)' }}><span className="w-9 h-9 rounded-full grid place-items-center text-white" style={{ backgroundColor: `${region.color}cc` }}>{item.kind === 'video' ? <Play className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}</span></span></span>
                        <span className="min-w-0 flex-1 p-3 flex flex-col justify-center gap-1"><span className="text-[9px] font-black uppercase tracking-wider" style={{ color: 'var(--brand-gold)' }}>{item.kind === 'video' ? (ar ? 'فيديو' : 'Video') : item.isComic ? (ar ? 'قصة مصورة' : 'Comic') : (ar ? 'قصة' : 'Story')}</span><span className="text-xs font-extrabold leading-tight" style={{ color: 'var(--text-primary)' }}>{ar ? `${item.kind === 'video' ? 'مقطع' : item.isComic ? 'قصة مصورة' : 'قصة'} ${i + 1} من ${regionLabel(activeRegion)}` : `${item.kind === 'video' ? 'Video' : item.isComic ? 'Comic' : 'Story'} ${i + 1} · ${region.nameEn}`}</span></span>
                        <ExternalLink className="w-3.5 h-3.5 self-center me-3 shrink-0" style={{ color: 'var(--text-secondary)' }} />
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
                        onClick={() => openChampionStory(c.id)}
                        className="group relative aspect-[4/5] rounded-xl overflow-hidden border text-start cursor-pointer transition-all hover:-translate-y-0.5"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                          <LoreImage src={getChampSplash(c.id)} alt="" className="absolute inset-0 w-full h-full object-cover object-[50%_18%] transition-transform duration-500 group-hover:scale-110" fallback={c.name.slice(0, 1)} />
                        <span className="absolute inset-0" style={{ background: 'linear-gradient(180deg, transparent 35%, rgba(5,8,13,0.92) 100%)' }} />
                        <span className="absolute inset-x-0 bottom-0 p-2 flex items-center gap-1.5">
                          <LoreImage src={getChampIcon(c.id)} alt="" className="w-6 h-6 rounded-md border object-cover shrink-0" style={{ borderColor: `${region.color}cc` }} fallback={c.name.slice(0, 1)} />
                          <span className="text-[11px] font-black text-white leading-tight truncate">{c.name}</span>
                        </span>
                        <span className="absolute top-1.5 end-1.5 w-6 h-6 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: `${region.color}cc` }}>
                          <BookOpen className="w-3 h-3" />
                        </span>
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                    {ar ? 'اختار بطل عشان تعرف دوره وصلته بالمنطقة.' : 'Choose a champion to see their role and connection to this region.'}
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
                    { id: 'world-map', labelAr: 'الخريطة', labelEn: 'Map', icon: <Compass className="w-3.5 h-3.5" /> },
                    { id: 'region-detail', labelAr: `تفاصيل ${regionLabel(activeRegion)}`, labelEn: `${regionLabel(activeRegion)} details`, icon: <BookOpen className="w-3.5 h-3.5" /> },
                    { id: 'all-champions', labelAr: 'كل أبطال المنطقة', labelEn: 'All region champions', icon: <Users className="w-3.5 h-3.5" /> },
                    { id: 'independent-stories', labelAr: 'المستقلون', labelEn: 'Independent champions', icon: <Sparkles className="w-3.5 h-3.5" /> },
                    { id: 'story-threads', labelAr: 'خيوط القصص', labelEn: 'Story connections', icon: <Swords className="w-3.5 h-3.5" /> },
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

            </div>
          </div>

          {/* All region champions */}
          {(regionStoryChampions.length > 0 || regionChamps.length > 0) && (
            <article id="all-champions" className="riot-panel p-5 sm:p-6 space-y-4 scroll-mt-24">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="text-lg sm:text-xl font-black flex items-center gap-2">
                  <Users className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />
                  {ar ? `كل أبطال ${regionLabel(activeRegion)}` : `All champions of ${region.nameEn}`}
                  <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>({regionStoryChampions.length || regionChamps.length})</span>
                </h3>
                <span className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                  {ar ? 'اختار أي بطل عشان تفتح حكايته كاملة هنا.' : 'Choose a champion to open their full story here.'}
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-2.5">
                {(regionStoryChampions.length ? regionStoryChampions : regionChamps.map((champion) => ({ champion, story: undefined }))).map(({ champion: c, story }) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => openChampionStory(c.id)}
                    className="group flex flex-col items-center gap-1.5 p-2 rounded-2xl border cursor-pointer transition-all hover:-translate-y-0.5"
                    style={{ borderColor: activeChampId === c.id ? region.color : 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}
                  >
                    <span className="relative w-full aspect-square rounded-xl overflow-hidden">
                      <LoreImage src={getChampSplash(c.id)} alt="" className="absolute inset-0 w-full h-full object-cover object-[50%_20%] transition-transform duration-500 group-hover:scale-110" fallback={c.name.slice(0, 1)} />
                      <span className="absolute inset-x-0 bottom-0 h-1/2" style={{ background: 'linear-gradient(180deg, transparent, rgba(5,8,13,0.78))' }} />
                      <LoreImage src={getChampIcon(c.id)} alt="" className="absolute bottom-1.5 start-1.5 w-7 h-7 rounded-lg border-2 object-cover" style={{ borderColor: `${region.color}cc` }} fallback={c.name.slice(0, 1)} />
                    </span>
                    <span className="text-[11px] font-extrabold leading-tight text-center line-clamp-1 w-full" style={{ color: 'var(--text-primary)' }}>
                      {c.name}
                    </span>
                    <span className="text-[9px] leading-snug line-clamp-2 text-center" style={{ color: 'var(--text-secondary)' }}>
                      {story ? story.titleAr : ar ? getChampionLoreProfile(c.id, c.tags || [], c.name).summaryAr : getChampionLoreProfile(c.id, c.tags || [], c.name).summaryEn}
                    </span>
                  </button>
                ))}
              </div>
            </article>
          )}
          <button type="button" onClick={() => selectRegion(nextRegionId, true)} className="w-full text-start rounded-2xl border p-5 sm:p-6 flex items-center justify-between gap-4 cursor-pointer transition-colors hover:opacity-90" style={{ borderColor: `${nextRegion.color}77`, background: `linear-gradient(110deg, ${nextRegion.color}1f, var(--bg-surface))` }}>
            <span className="min-w-0 space-y-1">
              <span className="block text-[10px] font-black uppercase tracking-wider" style={{ color: nextRegion.color }}>{ar ? 'اقرأ التالي' : 'Read next'}</span>
              <span className="block text-xl font-black">{ar ? shortRegionName(nextRegion.nameAr) : nextRegion.nameEn}</span>
              <span className="block text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{ar ? storyCopy?.nextReason.ar : storyCopy?.nextReason.en}</span>
            </span>
            <RegionEmblem id={nextRegionId} detail={RUNETERRA_REGION_DETAILS[nextRegionId]} color={nextRegion.color} size="lg" />
          </button>
        </section>
      )}

      {getArchiveChampionStories('runeterrans').length > 0 && (
        <section id="independent-stories" className="order-4 riot-panel p-5 sm:p-6 space-y-4 scroll-mt-24">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <h2 className="text-lg sm:text-xl font-black flex items-center gap-2"><Sparkles className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />{ar ? 'المستقلون والعابرون بين العوالم' : 'The independent and world-roaming champions'}</h2>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{ar ? 'حكايات أبطال لا تجمعهم مملكة واحدة: من حراس الرون إلى قوى تتجاوز حدود العالم.' : 'Stories of champions beyond a single kingdom, from rune guardians to cosmic forces.'}</p>
            </div>
            <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>({getArchiveChampionStories('runeterrans').length})</span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-2.5">
            {getArchiveChampionStories('runeterrans').map((story) => {
              const champ = allChampions.find((item) => loreNamesMatch(story.id, item.id, item.name));
              if (!champ) return null;
              return <button key={story.id} type="button" onClick={() => openChampionStory(champ.id)} className="group flex flex-col items-center gap-1.5 p-2 rounded-2xl border cursor-pointer hover:-translate-y-0.5" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}><span className="relative w-full aspect-square rounded-xl overflow-hidden"><LoreImage src={getChampSplash(champ.id)} alt="" className="absolute inset-0 w-full h-full object-cover object-[50%_20%]" fallback={champ.name.slice(0, 1)} /><span className="absolute inset-x-0 bottom-0 h-1/2" style={{ background: 'linear-gradient(180deg, transparent, rgba(5,8,13,.8))' }} /></span><span className="text-[11px] font-black text-center">{story.nameAr}</span><span className="text-[9px] text-center line-clamp-2" style={{ color: 'var(--text-secondary)' }}>{story.titleAr}</span></button>;
            })}
          </div>
        </section>
      )}

      <section id="story-threads" className="order-5 riot-panel p-5 sm:p-6 space-y-4 scroll-mt-24">
        <div>
          <h2 className="text-lg sm:text-xl font-black flex items-center gap-2"><Swords className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />{ar ? 'خيوط بتربط الحكايات' : 'How the stories connect'}</h2>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{ar ? 'اختار مسارًا، وبعدها افتح أي بطل جواه عشان تكمّل الحكاية من زاوية تانية.' : 'Choose a thread, then open any champion in it to follow the story from another angle.'}</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {RUNETERRA_STORY_THREADS.map((thread) => (
            <article key={thread.id} className="rounded-2xl border p-4 space-y-3" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}>
              <div>
                <h3 className="text-sm sm:text-base font-black" style={{ color: 'var(--text-primary)' }}>{ar ? thread.titleAr : thread.titleEn}</h3>
                <p className="text-xs leading-6 mt-1" style={{ color: 'var(--text-secondary)' }}>{ar ? thread.descriptionAr : thread.descriptionEn}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {thread.championIds.map((id) => {
                  const champ = allChampions.find((item) => loreNamesMatch(id, item.id, item.name));
                  if (!champ) return null;
                  const story = getArchiveChampionStory(champ.id, champ.name);
                  return <button key={id} type="button" onClick={() => openChampionStory(champ.id)} className="inline-flex items-center gap-1.5 ps-1 pe-2.5 py-1 rounded-full border text-[11px] font-bold cursor-pointer hover:opacity-80" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}><LoreImage src={getChampIcon(champ.id)} alt="" className="w-5 h-5 rounded-full object-cover" fallback={champ.name.slice(0, 1)} />{ar ? story?.nameAr || champ.name : champ.name}</button>;
                })}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ───────────────────────── TIMELINE ───────────────────────── */}
      <section id="timeline" className="order-6 riot-panel p-5 sm:p-6 space-y-5 scroll-mt-24">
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
            ? 'اختار بطلًا لفتح حكايته هنا مباشرة، من غير ما تخرج لصفحة المهارات.'
            : 'Choose a champion to read their story here, without leaving for the abilities page.'}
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
            if (e.target === e.currentTarget) closeChampionStory();
          }}
        >
          <div
            className="w-full max-w-3xl rounded-3xl border overflow-hidden my-4"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
          >
            <div className="relative h-48 sm:h-64">
              <LoreImage src={getChampSplash(activeChamp.id)} alt={activeChamp.name} className="absolute inset-0 w-full h-full object-cover object-[50%_18%]" fallback={activeChamp.name.slice(0, 1)} />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(5,8,13,0.1) 0%, rgba(5,8,13,0.55) 55%, var(--bg-surface) 100%)' }} />
              <button
                type="button"
                onClick={closeChampionStory}
                aria-label={ar ? 'إغلاق قصة البطل' : 'Close champion story'}
                className="absolute top-3 end-3 w-10 h-10 rounded-full flex items-center justify-center border cursor-pointer text-white"
                style={{ backgroundColor: 'rgba(5,8,13,0.7)', borderColor: 'var(--border-strong)' }}
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end gap-3">
                <LoreImage src={getChampIcon(activeChamp.id)} alt="" className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 object-cover shrink-0" style={{ borderColor: `${activeProfile.region.color}cc` }} fallback={activeChamp.name.slice(0, 1)} />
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
              {!activeArchiveStory && <p className="text-sm leading-7" style={{ color: 'var(--text-primary)' }}>
                {ar ? activeProfile.summaryAr : activeProfile.summaryEn}
              </p>}

              {ar && activeArchiveStory ? (
                <article className="rounded-2xl border p-4 sm:p-5 space-y-4" style={{ borderColor: `${activeProfile.region.color}66`, backgroundColor: 'var(--bg-muted)' }}>
                  <div className="pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                    <h4 className="text-lg sm:text-xl font-black" style={{ color: 'var(--text-primary)' }}>{activeArchiveStory.titleAr}</h4>
                    <p className="text-xs font-bold mt-1" style={{ color: 'var(--brand-gold)' }}>{activeArchiveStory.epithetAr}</p>
                  </div>
                  {activeArchiveStory.paragraphsAr.map((paragraph, index) => (
                    <p key={index} className="text-sm leading-8" style={{ color: 'var(--text-primary)' }}>{paragraph}</p>
                  ))}
                </article>
              ) : CHAMPION_LORE_STORIES[activeChamp.id] ? (
                <article className="rounded-2xl border p-4 sm:p-5 space-y-4" style={{ borderColor: `${activeProfile.region.color}66`, backgroundColor: 'var(--bg-muted)' }}>
                  <h4 className="text-base font-black flex items-center gap-2"><BookOpen className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />{ar ? `حكاية ${activeChamp.name}` : `${activeChamp.name}’s story`}</h4>
                  {(['opening', 'turningPoint', 'present'] as const).map((part, index) => {
                    const story = CHAMPION_LORE_STORIES[activeChamp.id];
                    const copy = story[`${part}${ar ? 'Ar' : 'En'}`];
                    const labelsAr = ['البداية', 'اللحظة الفاصلة', 'حكايته الآن'];
                    const labelsEn = ['Where it begins', 'The turning point', 'Where the story stands'];
                    return (
                      <section key={part} className="space-y-1.5">
                        <h5 className="text-xs font-black" style={{ color: activeProfile.region.color }}>{ar ? labelsAr[index] : labelsEn[index]}</h5>
                        <p className="text-sm leading-8" style={{ color: 'var(--text-primary)' }}>{copy}</p>
                      </section>
                    );
                  })}
                </article>
              ) : (
                <article className="rounded-2xl border p-4 sm:p-5 space-y-2" style={{ borderColor: `${activeProfile.region.color}66`, backgroundColor: 'var(--bg-muted)' }}>
                  <h4 className="text-base font-black flex items-center gap-2"><BookOpen className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />{ar ? `حكاية ${activeChamp.name} في ${shortRegionName(activeProfile.region.nameAr)}` : `${activeChamp.name} in ${activeProfile.region.nameEn}`}</h4>
                  <p className="text-sm leading-8 whitespace-pre-line" style={{ color: 'var(--text-primary)' }}>{ar ? RUNETERRA_REGION_DETAILS[activeProfile.region.id]?.summaryAr : RUNETERRA_REGION_DETAILS[activeProfile.region.id]?.summaryEn}</p>
                  <p className="text-xs leading-7" style={{ color: 'var(--text-secondary)' }}>{ar ? 'الملخص يعرّف بالبطل، والسياق هنا يشرح الصراع الأكبر في موطنه. اختار حليفًا أو خصمًا عشان تتبع خيطًا تانيًا.' : 'The profile introduces the champion; this context explains the wider conflict in their home. Choose an ally or rival to follow another thread.'}</p>
                </article>
              )}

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
                        onClick={() => openChampionStory(id)}
                        className="inline-flex items-center gap-1.5 ps-1 pe-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer hover:opacity-85"
                        style={{ borderColor: 'rgba(52,211,153,0.45)', backgroundColor: 'rgba(52,211,153,0.08)', color: 'var(--text-primary)' }}
                      >
                        <LoreImage src={getChampIcon(id)} alt="" className="w-5 h-5 rounded-full object-cover" fallback={champName(id).slice(0, 1)} />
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
                        onClick={() => openChampionStory(id)}
                        className="inline-flex items-center gap-1.5 ps-1 pe-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer hover:opacity-85"
                        style={{ borderColor: 'rgba(251,113,133,0.45)', backgroundColor: 'rgba(251,113,133,0.08)', color: 'var(--text-primary)' }}
                      >
                        <LoreImage src={getChampIcon(id)} alt="" className="w-5 h-5 rounded-full object-cover" fallback={champName(id).slice(0, 1)} />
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
                    {activeVideos.slice(0, 4).map((v, i) => (
                      <a
                        key={v.videoId}
                        href={v.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border"
                        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
                      >
                        <Play className="w-3 h-3" style={{ color: 'var(--brand-gold)' }} />
                        {ar ? `فيديو ${i + 1}` : `Lore clip ${i + 1}`}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <button
                  type="button"
                  onClick={closeChampionStory}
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
          aria-label={ar ? `صورة من ${regionLabel(activeRegion)}` : `Image from ${region.nameEn}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightbox(null);
          }}
        >
          <figure className="w-full max-w-4xl space-y-3">
            <div className="relative">
              <LoreImage src={lightbox.src} alt={ar ? 'مشهد من عالم رونتيرا' : 'A scene from Runeterra'} className="w-full max-h-[68vh] object-contain rounded-2xl border" style={{ borderColor: 'var(--border-strong)', backgroundColor: '#05080d' }} />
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
            {lightbox && (
              <figcaption className="rounded-2xl border p-3.5 space-y-1" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
                <div className="text-sm font-black" style={{ color: 'var(--text-primary)' }}>
                  {ar ? `مشهد من ${regionLabel(activeRegion)}` : `A scene from ${region.nameEn}`}
                </div>
              </figcaption>
            )}
          </figure>
        </div>
      )}
      <footer className="text-[10px] flex flex-wrap items-center gap-x-2 gap-y-1 pt-2" style={{ color: 'var(--text-secondary)' }}>
        <span>{ar ? 'المصادر:' : 'Sources:'}</span>
        <a href="https://universe.leagueoflegends.com/en_US/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">League of Legends Universe</a>
        <span aria-hidden="true">·</span>
        <a href="https://map.leagueoflegends.com/en_US/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Runeterra Map</a>
      </footer>
    </div>
  );
};
