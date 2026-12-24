import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Clock,
  Compass,
  Crown,
  ExternalLink,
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
import { getArchiveChampionStories, getArchiveChampionStory, loreNamesMatch, normalizeLoreName, RUNETERRA_ARCHIVE_REGIONS } from '../data/runeterraArchive';
import type { DDragonChampionSummary } from '../services/riotApi';
import { navigateRoute } from '../utils/navigation';
import type { Lang } from '../types';
import { StoryRelationshipCards } from './StoryRelationshipCards';
import { ChampionFullStory } from './ChampionFullStory';
import { RegionAudioStory } from './RegionAudioStory';
import { getStoryRelationshipEntries } from '../utils/storyRelationshipEntries';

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

const LoreImage: React.FC<{ src: string; alt: string; className: string; style?: React.CSSProperties; fallback?: string; eager?: boolean }> = ({ src, alt, className, style, fallback, eager = false }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (failed) {
    return <span aria-label={alt} role="img" className={`${className} grid place-items-center font-black`} style={{ ...style, background: 'linear-gradient(145deg, var(--bg-muted), var(--bg-surface))', color: 'var(--brand-gold)' }}>{fallback || '✦'}</span>;
  }
  return <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" className={className} style={style} onError={() => setFailed(true)} />;
};

/** Lore deep links may carry the /en prefix (/en/lore/ionia); route matching
 *  must see through it, and navigation must preserve it. */
const stripLangPrefix = (path: string): string => path.replace(/^\/en(?=\/lore(?:\/|$))/, '');
const langPrefix = (): string =>
  typeof window !== 'undefined' && /^\/en\/lore(?:\/|$)/.test(window.location.pathname) ? '/en' : '';

const shortRegionName = (nameAr: string): string => nameAr.replace(/\s*\([^)]*\)\s*$/, '').trim();

/** Arabic counts take the dual and the plural: 1 بطل واحد, 2 بطلان, 3-10 أبطال. */
const champCountLabel = (ar: boolean, n: number): string => {
  if (!ar) return n === 1 ? '1 champion' : `${n} champions`;
  if (n === 1) return 'بطل واحد';
  if (n === 2) return 'بطلان';
  if (n >= 3 && n <= 10) return `${n} أبطال`;
  return `${n} بطل`;
};

const FACT_ICONS = [Crown, Compass, Zap, Shield];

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
        borderColor: selected ? 'rgba(205,174,110,0.95)' : 'var(--border-strong)',
        backgroundColor: 'var(--bg-surface)',
        boxShadow: selected ? `0 0 0 3px ${color}33` : undefined,
      }}
    >
      {detail?.emblem ? (
        <LoreImage src={detail.emblem} alt="" className="w-full h-full object-contain" />
      ) : id === 'void' ? (
        <span
          className="w-full h-full rounded-full flex items-center justify-center"
          style={{
            background: 'radial-gradient(circle, #06030b 38%, rgba(168,85,247,0.55) 72%, rgba(88,28,135,0.2) 100%)',
          }}
        >
          <span
            className="w-1/2 h-1/2 rounded-full border border-purple-400/70"
            style={{ backgroundColor: '#050209' }}
          />
        </span>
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
    const path = stripLangPrefix(typeof window !== 'undefined' ? window.location.pathname : '/lore');
    const slug = path.match(/^\/lore\/(?:region\/)?([a-z0-9-]+)\/?$/i)?.[1]?.toLowerCase();
    const storyId = path.match(/^\/lore\/champion\/([a-z0-9-]+)\/?$/i)?.[1];
    const storyChampion = allChampions.find((champ) => champ.id.toLowerCase() === storyId?.toLowerCase());
    return slug && (RUNETERRA_REGIONS[slug] || slug === 'runeterrans')
      ? slug
      : storyChampion
      ? getChampionLoreProfile(storyChampion.id, storyChampion.tags || [], storyChampion.name).region.id
      : 'ionia';
  });
  const [activeChampId, setActiveChampId] = useState<string | null>(() => {
    const storyId = typeof window !== 'undefined' ? stripLangPrefix(window.location.pathname).match(/^\/lore\/champion\/([a-z0-9-]+)\/?$/i)?.[1] : null;
    return allChampions.find((champ) => champ.id.toLowerCase() === storyId?.toLowerCase())?.id || null;
  });
  const [storyReturnPath, setStoryReturnPath] = useState<string>(() => {
    const raw = typeof window !== 'undefined' ? window.location.pathname : '/lore';
    const path = stripLangPrefix(raw);
    return /^\/lore\/(?:region\/)?[a-z0-9-]+\/?$/i.test(path) ? raw : `${langPrefix()}/lore`;
  });
  const [openEra, setOpenEra] = useState<number>(0);
  const [lightbox, setLightbox] = useState<WorldGalleryImage | null>(null);
  const [showAllGallery, setShowAllGallery] = useState(false);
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
  const activeArchiveStory = activeChamp ? getArchiveChampionStory(activeChamp.id, activeChamp.name) : undefined;
  const activeChampionStory = activeChamp ? CHAMPION_LORE_STORIES[activeChamp.id] : undefined;
  const activeRelationshipCopy = activeProfile
    ? (ar ? activeProfile.relationshipsAr : activeProfile.relationshipsEn)
    : '';
  const activeStoryText = activeChampionStory
    ? [
        ar ? activeChampionStory.openingAr : activeChampionStory.openingEn,
        ar ? activeChampionStory.turningPointAr : activeChampionStory.turningPointEn,
        ar ? activeChampionStory.presentAr : activeChampionStory.presentEn,
      ]
    : ar
      ? activeArchiveStory?.paragraphsAr || []
      : [];
  const activeRelationshipCandidates = activeProfile
    ? [...new Set([...activeProfile.allies, ...activeProfile.rivals, ...activeProfile.related])]
        .flatMap((id) => {
          const champion = allChampions.find((item) => item.id.toLowerCase() === id.toLowerCase());
          if (!champion) return [];
          return [{
            id: champion.id,
            name: champion.name,
            nameAr: getArchiveChampionStory(champion.id, champion.name)?.nameAr,
          }];
        })
    : [];
  const activeRelationshipEntries = useMemo(
    () =>
      activeChamp
        ? getStoryRelationshipEntries(
            activeRelationshipCandidates.map((champion) => champion.id),
            activeRelationshipCandidates,
            [activeRelationshipCopy, ...activeStoryText]
          )
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeChampId, ar, allChampions]
  );
  const hasActiveRelationshipSection = activeRelationshipEntries.length > 0;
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
  const regionLabel = (id: string): string => {
    const meta = RUNETERRA_REGIONS[id];
    if (!meta) return id;
    return ar ? shortRegionName(meta.nameAr) : meta.nameEn;
  };

  const selectRegion = (key: string, scroll = false) => {
    if (!RUNETERRA_REGIONS[key] && key !== 'runeterrans') return;
    setActiveRegion(key);
    setActiveChampId(null);
    navigateRoute(`${langPrefix()}/lore/${key}`);
    if (scroll) {
      window.setTimeout(() => {
        const targetId = key === 'runeterrans' ? 'independent-stories' : 'region-detail';
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const openChampionStory = (championId: string) => {
    const champion = allChampions.find((item) => item.id.toLowerCase() === championId.toLowerCase());
    if (!champion) return;
    setStoryReturnPath(`${langPrefix()}/lore/${activeRegion}`);
    setActiveRegion(getChampionLoreProfile(champion.id, champion.tags || [], champion.name).region.id);
    setActiveChampId(champion.id);
    storyOpenedFromPage.current = true;
    navigateRoute(`${langPrefix()}/lore/champion/${encodeURIComponent(champion.id)}`);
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
      const path = stripLangPrefix(window.location.pathname);
      const storyId = path.match(/^\/lore\/champion\/([a-z0-9-]+)\/?$/i)?.[1];
      const storyChampion = allChampions.find((champ) => champ.id.toLowerCase() === storyId?.toLowerCase());
      if (storyChampion) {
        const regionId = getChampionLoreProfile(storyChampion.id, storyChampion.tags || [], storyChampion.name).region.id;
        setActiveChampId(storyChampion.id);
        setActiveRegion(regionId);
        setStoryReturnPath(`${langPrefix()}/lore/${regionId}`);
        return;
      }
      setActiveChampId(null);
      storyOpenedFromPage.current = false;
      const slug = path.match(/^\/lore\/(?:region\/)?([a-z0-9-]+)\/?$/i)?.[1]?.toLowerCase();
      if (slug && (RUNETERRA_REGIONS[slug] || slug === 'runeterrans')) setActiveRegion(slug);
      else if (/^\/lore\/?$/i.test(path)) setActiveRegion('ionia');
    };
    syncLoreRoute();
    window.addEventListener('popstate', syncLoreRoute);
    return () => window.removeEventListener('popstate', syncLoreRoute);
  }, [allChampions]);

  // Region deep link (/lore/ionia, /en/lore/ionia): land on the region
  // detail instead of leaving the visitor at the hero/map above it.
  const deepLinkScrolled = useRef(false);
  useEffect(() => {
    if (deepLinkScrolled.current) return;
    deepLinkScrolled.current = true;
    const slug = stripLangPrefix(window.location.pathname).match(/^\/lore\/(?:region\/)?([a-z0-9-]+)\/?$/i)?.[1]?.toLowerCase();
    if (!slug || slug === 'champion' || !(RUNETERRA_REGIONS[slug] || slug === 'runeterrans')) return;
    const timer = window.setTimeout(() => {
      document.getElementById(slug === 'runeterrans' ? 'independent-stories' : 'region-detail')
        ?.scrollIntoView({ behavior: 'auto', block: 'start' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    setShowAllGallery(false);
  }, [activeRegion]);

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
  const nextRegionId = WORLD_ORDER[(WORLD_ORDER.indexOf(activeRegion) + 1) % WORLD_ORDER.length];
  const nextRegion = RUNETERRA_REGIONS[nextRegionId];
  const mediaItems = world
    ? [
        ...world.videos.map((v) => ({ ...v, kind: 'video' as const, isComic: false })),
        ...world.stories.map((s) => ({ ...s, kind: 'story' as const, isComic: Boolean(s.isComic) })),
      ]
    : [];

  const urlStorySlug =
    typeof window !== 'undefined'
      ? stripLangPrefix(window.location.pathname).match(/^\/lore\/champion\/([a-z0-9-]+)\/?$/i)?.[1] || null
      : null;

  // Story deep link: render the story page (text + player fetch in parallel)
  // immediately from the URL slug instead of waiting for allChampions/game
  // data; the header fills in when champion data arrives, same layout.
  const storyPageSlug = activeChamp?.id || (allChampions.length === 0 ? urlStorySlug : null);
  if (storyPageSlug) {
    const displayKey = storyPageSlug.charAt(0).toUpperCase() + storyPageSlug.slice(1);
    const displayName = activeChamp?.name || displayKey;
    const accent = activeProfile?.region.color || '#d9a84e';
    return (
      <div className="page-wrap py-6 sm:py-8 pb-36 lg:pb-20 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeChampionStory}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-extrabold cursor-pointer transition-colors hover:bg-white/[0.06]"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'rgba(9,13,22,0.5)', color: 'var(--text-primary)' }}
          >
            <span>{ar ? '→ رجوع لعالم رونتيرا' : '← Back to Runeterra'}</span>
          </button>
          {activeProfile && (
            <span
              className="px-3 py-1 rounded-full text-[11px] font-bold border"
              style={{ borderColor: `${activeProfile.region.color}55`, color: activeProfile.region.color, backgroundColor: `${activeProfile.region.color}14` }}
            >
              {ar ? shortRegionName(activeProfile.region.nameAr) : activeProfile.region.nameEn}
            </span>
          )}
        </div>

        {/* Full-width cinematic splash banner */}
        <header
          className="relative h-56 sm:h-72 lg:h-[360px] rounded-2xl overflow-hidden border"
          style={{ borderColor: `${accent}45`, backgroundColor: '#05080d' }}
        >
          <LoreImage
            eager
            src={getChampSplash(displayKey)}
            alt={displayName}
            className="absolute inset-0 w-full h-full object-cover object-top"
            fallback={displayName.slice(0, 1)}
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(180deg, rgba(9,13,22,0.08) 0%, rgba(9,13,22,0.45) 55%, rgba(9,13,22,0.96) 100%)' }}
          />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex items-end gap-4">
            <LoreImage
              eager
              src={getChampIcon(displayKey)}
              alt=""
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 object-cover shrink-0 shadow-xl"
              style={{ borderColor: `${accent}dd` }}
              fallback={displayName.slice(0, 1)}
            />
            <div className="min-w-0 space-y-1">
              <h1 className="text-3xl sm:text-4xl font-black leading-tight text-white">
                {displayName}
              </h1>
              <p className="text-xs sm:text-sm leading-relaxed max-w-2xl min-h-5" style={{ color: 'rgba(241,245,249,0.85)' }}>
                {activeProfile ? (ar ? activeProfile.summaryAr : activeProfile.summaryEn) : ''}
              </p>
            </div>
          </div>
        </header>

        {/* Full story flowing comfortably down the page */}
        <ChampionFullStory
          championKey={storyPageSlug}
          championName={displayName}
          accentColor={accent}
          lang={ar ? 'ar' : 'en'}
          defaultExpanded
          fallback={
            activeChamp && ar && activeArchiveStory && !CHAMPION_LORE_STORIES[activeChamp.id] ? (
              <article className="rounded-2xl border p-5 sm:p-8 space-y-5" style={{ borderColor: `${accent}55`, backgroundColor: 'rgba(9,13,22,0.72)' }}>
                <div className="pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                  <h4 className="text-lg sm:text-xl font-black" style={{ color: 'var(--text-primary)' }}>{activeArchiveStory.titleAr}</h4>
                  <p className="text-xs font-bold mt-1" style={{ color: 'var(--brand-gold)' }}>{activeArchiveStory.epithetAr}</p>
                </div>
                {activeArchiveStory.paragraphsAr.map((paragraph, index) => (
                  <p key={index} className="text-[15px] leading-[2.05] max-w-[72ch] mx-auto" style={{ color: 'var(--text-primary)' }}>{paragraph}</p>
                ))}
              </article>
            ) : activeChamp && CHAMPION_LORE_STORIES[activeChamp.id] ? (
              <article className="rounded-2xl border p-5 sm:p-8 space-y-5" style={{ borderColor: `${accent}55`, backgroundColor: 'rgba(9,13,22,0.72)' }}>
                <h4 className="text-base font-black flex items-center gap-2"><BookOpen className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />{ar ? `حكاية ${displayName}` : `${displayName}’s story`}</h4>
                {(['opening', 'turningPoint', 'present'] as const).map((part, index) => {
                  const story = CHAMPION_LORE_STORIES[activeChamp.id];
                  const copy = story[`${part}${ar ? 'Ar' : 'En'}`];
                  const labelsAr = ['البداية', 'اللحظة الفاصلة', 'حكايته الآن'];
                  const labelsEn = ['Where it begins', 'The turning point', 'Where the story stands'];
                  return (
                    <section key={part} className="space-y-2">
                      <h5 className="text-xs font-black" style={{ color: accent }}>{ar ? labelsAr[index] : labelsEn[index]}</h5>
                      {copy.split(/\n\s*\n/).filter(Boolean).map((paragraph, paragraphIndex) => (
                        <p key={paragraphIndex} className="text-[15px] leading-[2.05] max-w-[72ch]" style={{ color: 'var(--text-primary)' }}>{paragraph}</p>
                      ))}
                    </section>
                  );
                })}
              </article>
            ) : null
          }
        />

        {hasActiveRelationshipSection && (
          <StoryRelationshipCards
            entries={activeRelationshipEntries}
            lang={ar ? 'ar' : 'en'}
            onOpen={(id) => {
              openChampionStory(id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            accentColor={activeProfile?.region.color}
          />
        )}

        <div className="pt-2">
          <button
            type="button"
            onClick={closeChampionStory}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-extrabold cursor-pointer transition-colors hover:bg-white/[0.06]"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            {ar ? '→ رجوع لعالم رونتيرا' : '← Back to Runeterra'}
          </button>
        </div>
      </div>
    );
  }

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
                else if (archiveRegionSearch[0]) selectRegion(archiveRegionSearch[0], true);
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
                  <button key={id} type="button" onClick={() => { setStoryQuery(''); selectRegion(id, true); }} className="w-full text-start flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 cursor-pointer">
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
        <button type="button" onClick={() => scrollToId('world-map')} className="inline-flex items-center gap-1.5 text-xs font-bold hover:underline cursor-pointer" style={{ color: 'var(--brand-gold)' }}>
          <Compass className="w-3.5 h-3.5" />{ar ? 'أو انزل للخريطة مباشرة' : 'Or jump to the map'}
        </button>
      </header>

      {/* ───────────────────────── OFFICIAL MAP + SELECTED SUMMARY ───────────────────────── */}
      <section id="world-map" className="order-1 scroll-mt-24">
        <div className="riot-panel p-3 sm:p-4 space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="text-lg sm:text-xl font-black flex items-center gap-2">
                <Compass className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />
                {ar ? 'خريطة رونتيرا' : 'Map of Runeterra'}
              </h2>
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {ar ? 'اختار المنطقة من العلامات، وكبّر الخريطة واسحبها عند الحاجة.' : 'Choose a region from its marker. Zoom and drag the map as needed.'}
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
            className="relative -mx-3 sm:mx-auto w-[calc(100%+1.5rem)] sm:w-full max-w-[820px] aspect-square rounded-none sm:rounded-2xl overflow-hidden border select-none"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: '#0b1720', cursor: mapZoom > 1 ? (isMapDragging ? 'grabbing' : 'grab') : 'default', touchAction: mapZoom > 1 ? 'none' : 'pan-y' }}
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
                        boxShadow: active ? `0 0 0 2px rgba(205,174,110,0.95), 0 0 18px 2px rgba(205,174,110,0.45)` : `0 2px 10px rgba(0,0,0,0.65)`,
                        borderRadius: '9999px',
                      }}
                    >
                      <RegionEmblem id={key} detail={d} color={meta.color} size="sm" selected={active} />
                    </span>
                  </span>
                  <span
                    className="mt-1 px-1.5 py-0.5 rounded-md text-[9px] sm:text-[10px] font-black whitespace-nowrap pointer-events-none"
                    style={{
                      backgroundColor: active ? 'rgba(205,174,110,0.95)' : 'rgba(5,8,13,0.85)',
                      color: active ? '#0b0f14' : '#fff',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.45)',
                    }}
                  >
                    {ar ? shortRegionName(meta.nameAr) : meta.nameEn}
                  </span>
                </button>
              );
            })}

            {/* Bandle City & World Roamers are not on the material map */}
            <div className="absolute bottom-2.5 start-2.5 z-10 flex flex-wrap items-center gap-1.5 max-w-[calc(100%-20px)]">
              <button
                type="button"
                onClick={() => selectRegion('bandle', true)}
                aria-pressed={activeRegion === 'bandle'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[10px] font-black text-white cursor-pointer transition-colors hover:bg-black/70"
                style={{
                  borderColor: activeRegion === 'bandle' ? RUNETERRA_REGIONS.bandle.color : 'rgba(255,255,255,0.28)',
                  backgroundColor: 'rgba(5,8,13,0.68)',
                }}
              >
                <Sparkles className="w-3 h-3" style={{ color: RUNETERRA_REGIONS.bandle.color }} />
                {ar ? 'باندل سيتي — عالم خارج الخريطة' : 'Bandle City — off the map'}
              </button>
              <button
                type="button"
                onClick={() => selectRegion('runeterrans', true)}
                aria-pressed={activeRegion === 'runeterrans'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[10px] font-black text-white cursor-pointer transition-colors hover:bg-black/70"
                style={{
                  borderColor: activeRegion === 'runeterrans' ? 'var(--brand-gold)' : 'rgba(255,255,255,0.28)',
                  backgroundColor: 'rgba(5,8,13,0.68)',
                }}
              >
                <Sparkles className="w-3 h-3" style={{ color: 'var(--brand-gold)' }} />
                {ar ? 'العابرون بين العوالم' : 'World Roamers'}
              </button>
            </div>
            </div>
            <div className="absolute top-2 end-2 z-20 flex gap-1.5">
              <button type="button" onClick={() => zoomMap(0.35)} aria-label={ar ? 'تكبير الخريطة' : 'Zoom in'} className="w-10 h-10 rounded-xl border grid place-items-center text-white cursor-pointer" style={{ borderColor: 'rgba(255,255,255,.3)', backgroundColor: 'rgba(5,8,13,.78)' }}><ZoomIn className="w-4 h-4" /></button>
              <button type="button" onClick={() => zoomMap(-0.35)} aria-label={ar ? 'تصغير الخريطة' : 'Zoom out'} className="w-10 h-10 rounded-xl border grid place-items-center text-white cursor-pointer" style={{ borderColor: 'rgba(255,255,255,.3)', backgroundColor: 'rgba(5,8,13,.78)' }}><ZoomOut className="w-4 h-4" /></button>
              <button type="button" onClick={resetMap} aria-label={ar ? 'إعادة ضبط الخريطة' : 'Reset map'} className="w-10 h-10 rounded-xl border grid place-items-center text-white cursor-pointer" style={{ borderColor: 'rgba(255,255,255,.3)', backgroundColor: 'rgba(5,8,13,.78)' }}><RotateCcw className="w-4 h-4" /></button>
            </div>
          </div>

          <div className="text-[10px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            <MapPin className="w-3 h-3 inline me-1" style={{ color: 'var(--brand-gold)' }} />
            {ar ? 'اضغط على علامة لفتح المنطقة.' : 'Select a marker to open its region.'}
          </div>
        </div>

      </section>

      {/* ───────────────────────── REGION DETAIL ───────────────────────── */}
      {world && detail && (
        <section id="region-detail" className="order-3 space-y-5 scroll-mt-24">
          {/* Region hero banner */}
          <div className="relative overflow-hidden rounded-[28px] border" style={{ borderColor: `${region.color}66` }}>
            <div className="relative h-[280px] sm:h-[360px]">
              <LoreImage eager src={world.hero} alt={ar ? shortRegionName(region.nameAr) : region.nameEn} className="absolute inset-0 w-full h-full object-cover" fallback={ar ? shortRegionName(region.nameAr).slice(0, 1) : region.nameEn.slice(0, 1)} />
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

          <div className="space-y-5 min-w-0">
              <RegionAudioStory
                regionId={activeRegion}
                regionLabel={ar ? regionLabel(activeRegion) : region.nameEn}
                regionColor={region.color}
                lang={lang}
                fallbackParagraphs={(ar ? detail.summaryAr : detail.summaryEn).split(/\n\s*\n/).filter(Boolean)}
              />

              {false && world.gallery.length > 0 && (
                <article className="riot-panel mx-auto w-full max-w-4xl p-4 sm:p-5 space-y-4">
                  <h3 className="text-lg sm:text-xl font-black flex items-center gap-2"><ImageIcon className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />{ar ? `معرض ${regionLabel(activeRegion)}` : `${region.nameEn} gallery`}</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                    {world.gallery.slice(0, showAllGallery ? world.gallery.length : 6).map((img, i) => (
                      <button key={`${img.src}-${i}`} type="button" onClick={() => setLightbox(img)} aria-label={ar ? `مشهد ${i + 1} من ${regionLabel(activeRegion)}` : `Scene ${i + 1} from ${region.nameEn}`} className="group relative aspect-video rounded-xl border overflow-hidden cursor-pointer" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}>
                        <LoreImage src={img.src} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between gap-2 p-2" style={{ background: 'linear-gradient(180deg, transparent 40%, rgba(5,8,13,0.88))' }}>
                          <span className="text-[10px] font-extrabold text-white">{ar ? `مشهد ${i + 1}` : `Scene ${i + 1}`}</span>
                          <span className="w-6 h-6 rounded-lg grid place-items-center shrink-0" style={{ backgroundColor: 'rgba(205,174,110,0.92)', color: '#0b0f14' }}><ZoomIn className="w-3.5 h-3.5" /></span>
                        </span>
                      </button>
                    ))}
                  </div>
                  {world.gallery.length > 6 && (
                    <button type="button" onClick={() => setShowAllGallery((shown) => !shown)} aria-expanded={showAllGallery} className="inline-flex min-h-10 items-center gap-2 rounded-xl border px-3.5 text-xs font-extrabold cursor-pointer hover:opacity-80" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)', backgroundColor: 'var(--bg-muted)' }}>
                      {showAllGallery ? (ar ? 'عرض صور أقل' : 'Show fewer') : (ar ? `عرض كل الصور (${world.gallery.length})` : `Show all images (${world.gallery.length})`)}
                      <ChevronDown className={`w-4 h-4 transition-transform ${showAllGallery ? 'rotate-180' : ''}`} />
                    </button>
                  )}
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
                  {ar ? 'اختار أي بطل عشان تفتح حكايته كاملة هنا.' : 'Choose a champion to open their full story here.'}
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-2.5">
                {regionChamps.map((c) => {
                  const story = getArchiveChampionStory(c.id, c.name);
                  return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => openChampionStory(c.id)}
                    className="group flex flex-col items-center gap-1.5 p-2 rounded-2xl border cursor-pointer transition-all hover:-translate-y-0.5"
                    style={{ borderColor: activeChampId === c.id ? region.color : 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}
                  >
                    <span className="relative w-full aspect-square rounded-xl overflow-hidden">
                      <LoreImage src={getChampIcon(c.id)} alt={c.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" fallback={c.name.slice(0, 1)} />
                    </span>
                    <span className="text-[11px] font-extrabold leading-tight text-center line-clamp-1 w-full" style={{ color: 'var(--text-primary)' }}>
                      {c.name}
                    </span>
                    <span className="text-[9px] leading-snug line-clamp-2 text-center" style={{ color: 'var(--text-secondary)' }}>
                      {story ? story.titleAr : ar ? getChampionLoreProfile(c.id, c.tags || [], c.name).summaryAr : getChampionLoreProfile(c.id, c.tags || [], c.name).summaryEn}
                    </span>
                  </button>
                  );
                })}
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

      {activeRegion === 'runeterrans' && getArchiveChampionStories('runeterrans').length > 0 && (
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
              return <button key={story.id} type="button" onClick={() => openChampionStory(champ.id)} className="group flex flex-col items-center gap-1.5 p-2 rounded-2xl border cursor-pointer hover:-translate-y-0.5" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}><span className="relative w-full aspect-square rounded-xl overflow-hidden"><LoreImage src={getChampIcon(champ.id)} alt={champ.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" fallback={champ.name.slice(0, 1)} /></span><span className="text-[11px] font-black text-center">{story.nameAr}</span><span className="text-[9px] text-center line-clamp-2" style={{ color: 'var(--text-secondary)' }}>{story.titleAr}</span></button>;
            })}
          </div>
        </section>
      )}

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
    </div>
  );
};
