import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, ChevronDown, Compass, Globe2, Loader2, MapPin, Sparkles, Swords, Users } from 'lucide-react';
import { getChampIcon, getChampSplash } from '../data/cdn';
import { RUNETERRA_REGIONS, getChampionLoreProfile } from '../data/championLoreData';
import { RUNETERRA_TIMELINE } from '../data/runeterraTimeline';
import { CHAMPION_LORE_VIDEOS } from '../data/videoGuidesData';
import { fetchChampionDetail, type DDragonChampionSummary } from '../services/riotApi';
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

const shortRegionName = (nameAr: string): string => nameAr.replace(/\s*\([^)]*\)\s*$/, '').trim();

export const RuneterraLoreView: React.FC<RuneterraLoreViewProps> = ({ lang, allChampions, liveVersion }) => {
  const ar = lang !== 'en';
  const [activeRegion, setActiveRegion] = useState<string>('ionia');
  const [activeChampId, setActiveChampId] = useState<string | null>(null);
  const [openEra, setOpenEra] = useState<number>(0);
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

  const region = RUNETERRA_REGIONS[activeRegion] || RUNETERRA_REGIONS.runeterra;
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

  return (
    <div className="page-wrap py-8 sm:py-10 page-stack">
      {/* Hero */}
      <header className="relative overflow-hidden rounded-3xl border p-6 sm:p-10" style={{ borderColor: 'var(--border-subtle)', background: 'linear-gradient(135deg, rgba(200,170,110,0.12), rgba(10,14,22,0.4) 45%, rgba(59,130,246,0.10))' }}>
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
              ? 'كل بطل ورا حكاية، وكل منطقة ليها تاريخ. هنا تلاقي العوالم والمناطق والأبطال اللي منها، والخط الزمني اللي يوصّلك القصة من الأول لحد دلوقتي.'
              : 'Every champion has a story and every region has a history. Explore the worlds, the champions who call them home, and a timeline that connects the lore from the first ages to today.'}
          </p>
        </div>
      </header>

      {/* Map + active region */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-5">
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
            <svg viewBox="0 0 960 620" className="w-full h-auto" role="img" aria-label={ar ? 'خريطة تقريبية لمناطق رونتيرا' : 'Approximate map of Runeterra regions'}>
              <defs>
                <pattern id="lore-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#ffffff08" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="960" height="620" fill="url(#lore-grid)" />
              {/* Soft landmass silhouette (deliberately loose) */}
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
                  <g key={key} onClick={() => { setActiveRegion(key); setActiveChampId(null); }} className="cursor-pointer">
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
                  onClick={() => { setActiveRegion(key); setActiveChampId(null); }}
                  className="px-3 py-1.5 rounded-full text-[11px] font-bold border transition-colors cursor-pointer"
                  style={{
                    borderColor: active ? meta.color : 'var(--border-subtle)',
                    color: active ? meta.color : 'var(--text-secondary)',
                    backgroundColor: active ? `${meta.color}1a` : 'transparent',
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
            <div className="text-[11px] font-black uppercase tracking-wider" style={{ color: region.color }}>
              {ar ? 'عالم / منطقة' : 'World / Region'}
            </div>
            <h2 className="text-2xl font-black">{ar ? region.nameAr : region.nameEn}</h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {ar ? region.descAr : region.descEn}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
            <Users className="w-3.5 h-3.5" />
            {ar ? `${regionChamps.length} بطل من المنطقة` : `${regionChamps.length} champions`}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {regionChamps.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveChampId(c.id === activeChampId ? null : c.id)}
                className="inline-flex items-center gap-1.5 ps-1 pe-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition-colors hover:opacity-85"
                style={{
                  borderColor: activeChampId === c.id ? region.color : 'var(--border-subtle)',
                  backgroundColor: activeChampId === c.id ? `${region.color}22` : 'var(--bg-muted)',
                }}
              >
                <img src={getChampIcon(c.id)} alt="" loading="lazy" className="w-5 h-5 rounded-full object-cover" />
                <span>{c.name}</span>
              </button>
            ))}
            {regionChamps.length === 0 && (
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {ar ? 'مفيش أبطال مرتبطين بالمنطقة دي مباشرة.' : 'No champions mapped to this region yet.'}
              </span>
            )}
          </div>

          {activeChamp && activeProfile && (
            <div className="pt-3 border-t space-y-3" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-3">
                <img src={getChampIcon(activeChamp.id)} alt={activeChamp.name} loading="lazy" className="w-12 h-12 rounded-xl border object-cover" style={{ borderColor: `${activeProfile.region.color}88` }} />
                <div className="min-w-0">
                  <div className="font-black text-lg leading-tight">{activeChamp.name}</div>
                  <div className="text-[11px] font-bold" style={{ color: activeProfile.region.color }}>
                    {ar ? activeProfile.region.nameAr : activeProfile.region.nameEn} • {ar ? activeProfile.primaryRoleAr : activeProfile.primaryRoleEn}
                  </div>
                </div>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {ar ? activeProfile.summaryAr : activeProfile.summaryEn}
              </p>
              {fullLore && fullLore.id === activeChamp.id && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-black" style={{ color: 'var(--brand-gold)' }}>
                    {ar ? 'القصة الكاملة من Riot' : 'Full lore from Riot'}
                  </div>
                  {fullLore.loading ? (
                    <div className="flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      {ar ? 'جاري تحميل القصة...' : 'Loading the story...'}
                    </div>
                  ) : fullLore.text ? (
                    <div className="max-h-64 overflow-y-auto rounded-lg border p-2.5 text-[11px] leading-relaxed" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                      {fullLore.text}
                    </div>
                  ) : (
                    <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      {ar ? 'تعذّر تحميل القصة دلوقتي، جرّب تاني.' : 'Could not load the story right now, try again.'}
                    </p>
                  )}
                </div>
              )}
              {(activeProfile.allies.length > 0 || activeProfile.rivals.length > 0) && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[10px] font-black" style={{ color: '#34d399' }}>
                      <Users className="w-3 h-3" /> {ar ? 'حلفاء' : 'Allies'}
                    </span>
                    {activeProfile.allies.map((id) => (
                      <button key={id} type="button" onClick={() => setActiveChampId(id)} className="px-2 py-0.5 rounded-full text-[10px] font-bold border cursor-pointer hover:opacity-85" style={{ borderColor: 'rgba(52,211,153,0.4)', backgroundColor: 'rgba(52,211,153,0.08)' }}>
                        {champName(id)}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[10px] font-black" style={{ color: '#fb7185' }}>
                      <Swords className="w-3 h-3" /> {ar ? 'خصوم' : 'Rivals'}
                    </span>
                    {activeProfile.rivals.map((id) => (
                      <button key={id} type="button" onClick={() => setActiveChampId(id)} className="px-2 py-0.5 rounded-full text-[10px] font-bold border cursor-pointer hover:opacity-85" style={{ borderColor: 'rgba(251,113,133,0.4)', backgroundColor: 'rgba(251,113,133,0.08)' }}>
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
                  {activeVideos.slice(0, 3).map((v) => (
                    <a key={v.videoId} href={v.url} target="_blank" rel="noopener noreferrer" className="block text-[11px] font-bold underline decoration-dotted" style={{ color: 'var(--text-secondary)' }}>
                      {ar ? v.labelAr : v.labelEn}
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Champion spotlight with splash */}
      {activeChamp && activeProfile && (
        <section className="relative overflow-hidden rounded-3xl border min-h-[180px] flex items-end" style={{ borderColor: `${activeProfile.region.color}66` }}>
          <img src={getChampSplash(activeChamp.id)} alt={activeChamp.name} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover object-[50%_18%] opacity-45" />
          <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent 0%, rgba(7,10,16,0.55) 55%, rgba(7,10,16,0.95) 100%)` }} />
          <div className="relative p-5 sm:p-7 space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black border" style={{ borderColor: `${activeProfile.region.color}88`, color: activeProfile.region.color }}>
              <MapPin className="w-3 h-3" />
              {ar ? activeProfile.region.nameAr : activeProfile.region.nameEn}
            </div>
            <h3 className="text-2xl sm:text-3xl font-black">{activeChamp.name}</h3>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {ar ? activeProfile.summaryAr : activeProfile.summaryEn}
            </p>
          </div>
        </section>
      )}

      {/* Worlds gallery: official Riot region art */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Globe2 className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
          <h2 className="text-lg font-black">{ar ? 'صور العوالم' : 'Worlds Gallery'}</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {REGION_ORDER.filter((key) => RUNETERRA_REGIONS[key]?.imageUrl).map((key) => {
            const meta = RUNETERRA_REGIONS[key];
            const count = championsByRegion[key]?.length || 0;
            const active = key === activeRegion;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setActiveRegion(key);
                  setActiveChampId(null);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="group relative h-36 sm:h-44 rounded-2xl overflow-hidden border text-start cursor-pointer"
                style={{ borderColor: active ? meta.color : 'var(--border-subtle)' }}
              >
                <img
                  src={meta.imageUrl}
                  alt={ar ? shortRegionName(meta.nameAr) : meta.nameEn}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
                />
                <span
                  className="absolute inset-0"
                  style={{ background: 'linear-gradient(180deg, transparent 25%, rgba(5,8,13,0.92) 100%)' }}
                />
                <span className="absolute inset-x-0 bottom-0 p-3 flex items-end justify-between gap-2">
                  <span className="min-w-0">
                    <span className="block text-sm font-black text-white truncate">
                      {ar ? shortRegionName(meta.nameAr) : meta.nameEn}
                    </span>
                    <span className="block text-[10px] font-bold" style={{ color: meta.color }}>
                      {ar ? `${count} بطل` : `${count} champions`}
                    </span>
                  </span>
                  {active && <Sparkles className="w-4 h-4 shrink-0" style={{ color: meta.color }} />}
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
          {ar ? 'صور المناطق الرسمية من موقع Universe الرسمي بتاع Riot Games.' : 'Official region art from Riot Games’ Universe site.'}
        </p>
      </section>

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
            ? 'القصة بتتوسّع مع كل تحديث؛ افتح صفحة أي بطل من قسم الأبطال عشان تشوف قصته وأفلامه بالتفصيل.'
            : 'The story keeps growing with every patch; open any champion page to read their full lore and watch their videos.'}
        </p>
      </section>
    </div>
  );
};
