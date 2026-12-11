import React, { useMemo, useState } from 'react';
import { Bookmark, Check, Flame, ShieldAlert, Sparkles, Swords } from 'lucide-react';
import { getChampIcon, getChampSplash, getItemIcon, getSpellIcon } from '../data/cdn';
import type { Lang, MobaBuild, MobaLane, TrickEntry } from '../types';

interface MobaBuildsViewProps {
  game: 'wild-rift' | 'lol-pc';
  lang: Lang;
  builds: MobaBuild[];
  tricks: TrickEntry[];
  selectedBuildId: string | null;
  onSelectBuild: (id: string) => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
}

export const MobaBuildsView: React.FC<MobaBuildsViewProps> = ({
  game,
  lang,
  builds,
  tricks,
  selectedBuildId,
  onSelectBuild,
  savedIds,
  onToggleSave,
}) => {
  const [lane, setLane] = useState<MobaLane>('all');
  const [subTab, setSubTab] = useState<'builds' | 'tricks'>('builds');

  const accent = game === 'wild-rift' ? '#00c8ff' : '#c89b3c';
  const gameTitle =
    game === 'wild-rift'
      ? lang === 'ar'
        ? 'بيلدات وايلد ريفت (Wild Rift)'
        : 'Wild Rift Meta Builds'
      : lang === 'ar'
      ? 'بيلدات وتريكات لول بي سي (LoL PC)'
      : 'League of Legends PC Builds & Tricks';

  const lanes: { id: MobaLane; labelAr: string; labelEn: string }[] = [
    { id: 'all', labelAr: 'كل الأدوار', labelEn: 'All Lanes' },
    { id: 'top', labelAr: game === 'wild-rift' ? 'Baron / Top' : 'Top', labelEn: 'Top' },
    { id: 'jungle', labelAr: 'Jungle', labelEn: 'Jungle' },
    { id: 'mid', labelAr: 'Mid', labelEn: 'Mid' },
    { id: 'adc', labelAr: game === 'wild-rift' ? 'Dragon / ADC' : 'ADC', labelEn: 'ADC' },
    { id: 'support', labelAr: 'Support', labelEn: 'Support' },
  ];

  const filteredBuilds = useMemo(() => {
    return builds.filter((b) => lane === 'all' || b.lane === lane);
  }, [builds, lane]);

  const activeBuild =
    filteredBuilds.find((b) => b.id === selectedBuildId) || filteredBuilds[0] || null;

  const gameTricks = tricks.filter((t) => t.game === game || (game === 'wild-rift' && t.subject === 'General / Macro'));

  return (
    <div className="page-wrap py-8 sm:py-10 page-stack">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5" style={{ backgroundColor: accent }} />
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">{gameTitle}</h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {lang === 'ar'
              ? 'جدول الميتا + ترتيب المهارات + مسار الأدوات + نصائح'
              : 'Meta tier list, skill order matrix, item paths, and matchup tips'}
          </p>
        </div>

        {/* Sub-Tabs: Builds vs Tricks */}
        <div className="flex items-center border border-white/10 bg-[#0e1420] self-start">
          <button
            onClick={() => setSubTab('builds')}
            className={`px-4 py-2 text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-colors ${
              subTab === 'builds' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Swords className="w-4 h-4" style={{ color: accent }} />
            <span>{lang === 'ar' ? `البيلدات (${builds.length})` : `Builds (${builds.length})`}</span>
          </button>
          <button
            onClick={() => setSubTab('tricks')}
            className={`px-4 py-2 text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-colors ${
              subTab === 'tricks' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>{lang === 'ar' ? `تريكات وميكانيكس (${gameTricks.length})` : `Tricks (${gameTricks.length})`}</span>
          </button>
        </div>
      </div>

      {subTab === 'builds' ? (
        <>
          {/* Lane Filter Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {lanes.map((l) => {
              const active = lane === l.id;
              return (
                <button
                  key={l.id}
                  onClick={() => setLane(l.id)}
                  className={`px-3.5 py-1.5 text-xs font-bold border whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'text-white bg-white/10 border-white/30'
                      : 'text-slate-400 bg-[#0e1420] border-white/10 hover:text-white'
                  }`}
                  style={active ? { borderColor: accent, color: accent } : undefined}
                >
                  {lang === 'ar' ? l.labelAr : l.labelEn}
                </button>
              );
            })}
          </div>

          {/* U.GG-style Split Layout: Left Tier Table + Right Build Inspector */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Table */}
            <div className="xl:col-span-5 esports-panel overflow-hidden">
              <div className="grid grid-cols-12 px-3 py-2.5 bg-[#111827] border-b border-white/10 text-[11px] font-bold text-slate-400 uppercase">
                <div className="col-span-5">{lang === 'ar' ? 'البطل' : 'Champion'}</div>
                <div className="col-span-2 text-center">Tier</div>
                <div className="col-span-3 text-center">{lang === 'ar' ? 'الأدوات' : 'Core'}</div>
                <div className="col-span-2 text-end">WR%</div>
              </div>

              <div className="divide-y divide-white/5 max-h-[680px] overflow-y-auto">
                {filteredBuilds.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-400">
                    {lang === 'ar' ? 'مفيش بيلدات مطابقة للبحث في الدور ده.' : 'No builds found for this filter.'}
                  </div>
                ) : (
                  filteredBuilds.map((b) => {
                    const isSelected = activeBuild?.id === b.id;
                    const isSaved = savedIds.includes(b.id);
                    return (
                      <div
                        key={b.id}
                        onClick={() => onSelectBuild(b.id)}
                        className={`grid grid-cols-12 items-center px-3 py-2.5 cursor-pointer transition-colors ${
                          isSelected ? 'bg-white/[0.07] border-s-2' : 'hover:bg-white/[0.03]'
                        }`}
                        style={isSelected ? { borderInlineStartColor: accent } : undefined}
                      >
                        <div className="col-span-5 flex items-center gap-2.5 min-w-0">
                          <img loading="lazy" decoding="async"
                            src={getChampIcon(b.championKey)}
                            alt={b.champion}
                            className="w-9 h-9 object-cover border border-white/15 shrink-0 bg-[#080b12]"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-white truncate">{b.champion}</div>
                            <div className="text-[11px] text-slate-400 uppercase">{b.lane}</div>
                          </div>
                        </div>

                        <div className="col-span-2 flex justify-center">
                          <span
                            className="px-2 py-0.5 text-xs font-display font-bold border"
                            style={{
                              borderColor: `${accent}55`,
                              color: accent,
                              backgroundColor: `${accent}15`,
                            }}
                          >
                            {b.tier}
                          </span>
                        </div>

                        <div className="col-span-3 flex items-center justify-center gap-1">
                          {b.coreItems.slice(0, 3).map((item, idx) => {
                            const src = getItemIcon(item.itemId);
                            return src ? (
                              <img loading="lazy" decoding="async"
                                key={idx}
                                src={src}
                                alt={item.name}
                                title={lang === 'ar' ? item.nameAr : item.name}
                                className="w-6 h-6 border border-white/15 bg-[#080b12]"
                              />
                            ) : (
                              <span key={idx} className="w-6 h-6 bg-white/5 border border-white/10 text-[9px] flex items-center justify-center">
                                {item.name[0]}
                              </span>
                            );
                          })}
                        </div>

                        <div className="col-span-2 flex items-center justify-end gap-2">
                          <span className="text-xs font-display font-bold text-emerald-400">{b.winRate}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleSave(b.id);
                            }}
                            className={`p-1 hover:text-white cursor-pointer ${
                              isSaved ? 'text-[#c89b3c]' : 'text-slate-500'
                            }`}
                          >
                            <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Inspector */}
            {activeBuild && (
              <div className="xl:col-span-7 esports-panel overflow-hidden">
                {/* Splash Header */}
                <div className="relative h-44 sm:h-52 bg-[#080b12] border-b border-white/10 overflow-hidden">
                  <img loading="lazy" decoding="async"
                    src={getChampSplash(activeBuild.championKey)}
                    alt={activeBuild.champion}
                    className="w-full h-full object-cover object-top opacity-45"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0e1420] via-[#0e1420]/60 to-transparent" />
                  <div className="absolute bottom-4 start-4 end-4 flex flex-wrap items-end justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <img loading="lazy" decoding="async"
                        src={getChampIcon(activeBuild.championKey)}
                        alt={activeBuild.champion}
                        className="w-16 h-16 border-2 object-cover bg-[#080b12]"
                        style={{ borderColor: accent }}
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-2xl font-extrabold text-white">{activeBuild.champion}</h2>
                          <span
                            className="px-2 py-0.5 text-xs font-display font-bold border"
                            style={{ borderColor: accent, color: accent, backgroundColor: `${accent}20` }}
                          >
                            {activeBuild.tier} TIER
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                          {lang === 'ar' ? activeBuild.titleAr : activeBuild.titleEn}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {activeBuild.spells.map((sp) => (
                        <div key={sp.spellKey} className="text-center">
                          <img loading="lazy" decoding="async"
                            src={getSpellIcon(sp.spellKey)}
                            alt={sp.name}
                            title={sp.name}
                            className="w-9 h-9 border border-white/20 bg-[#080b12]"
                          />
                        </div>
                      ))}
                      <button
                        onClick={() => onToggleSave(activeBuild.id)}
                        className={`px-3 py-2 border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                          savedIds.includes(activeBuild.id)
                            ? 'bg-[#c89b3c]/20 border-[#c89b3c] text-[#c89b3c]'
                            : 'bg-[#080b12]/80 border-white/20 text-white hover:border-white/40'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" fill={savedIds.includes(activeBuild.id) ? 'currentColor' : 'none'} />
                        <span>{savedIds.includes(activeBuild.id) ? (lang === 'ar' ? 'محفوظ' : 'Saved') : lang === 'ar' ? 'حفظ' : 'Save'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Details Body */}
                <div className="p-5 space-y-6">
                  {/* Meta Stats Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                    <div className="p-2.5 bg-[#0a0f1a] border border-white/10">
                      <div className="text-[11px] text-slate-400">{lang === 'ar' ? 'نسبة الفوز' : 'Win Rate'}</div>
                      <div className="text-base font-display font-bold text-emerald-400">{activeBuild.winRate}</div>
                    </div>
                    <div className="p-2.5 bg-[#0a0f1a] border border-white/10">
                      <div className="text-[11px] text-slate-400">{lang === 'ar' ? 'نسبة الاختيار' : 'Pick Rate'}</div>
                      <div className="text-base font-display font-bold text-white">{activeBuild.pickRate}</div>
                    </div>
                    <div className="p-2.5 bg-[#0a0f1a] border border-white/10">
                      <div className="text-[11px] text-slate-400">{lang === 'ar' ? 'الصعوبة' : 'Difficulty'}</div>
                      <div className="text-sm font-bold text-amber-300">
                        {lang === 'ar' ? activeBuild.difficulty : activeBuild.difficultyEn}
                      </div>
                    </div>
                    <div className="p-2.5 bg-[#0a0f1a] border border-white/10">
                      <div className="text-[11px] text-slate-400">{lang === 'ar' ? 'تطوير المهارات' : 'Skill Priority'}</div>
                      <div className="text-sm font-display font-bold text-white">
                        {activeBuild.skillPriority.join(' > ')}
                      </div>
                    </div>
                  </div>

                  {/* Items Path */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {lang === 'ar' ? 'مسار الأدوات والأحذية' : 'Item Build Path'}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2.5 p-3 bg-[#0a0f1a] border border-white/10">
                      {activeBuild.coreItems.map((item, i) => {
                        const icon = getItemIcon(item.itemId);
                        return (
                          <div key={i} className="flex items-center gap-2">
                            <div className="flex flex-col items-center w-16 text-center">
                              {icon && (
                                <img loading="lazy" decoding="async"
                                  src={icon}
                                  alt={item.name}
                                  className="w-10 h-10 border border-white/20 bg-[#080b12]"
                                />
                              )}
                              <span className="text-[10px] text-slate-300 mt-1 leading-tight">
                                {lang === 'ar' ? item.nameAr : item.name}
                              </span>
                            </div>
                            {i < activeBuild.coreItems.length - 1 && (
                              <span className="text-slate-600 text-xs">→</span>
                            )}
                          </div>
                        );
                      })}
                      <div className="h-10 w-[1px] bg-white/10 mx-1 hidden sm:block" />
                      <div className="flex flex-col items-center w-20 text-center">
                        {getItemIcon(activeBuild.boots.itemId) && (
                          <img loading="lazy" decoding="async"
                            src={getItemIcon(activeBuild.boots.itemId)!}
                            alt={activeBuild.boots.name}
                            className="w-10 h-10 border border-[#00c8ff]/40 bg-[#080b12]"
                          />
                        )}
                        <span className="text-[10px] text-[#00c8ff] mt-1 leading-tight">
                          {lang === 'ar' ? activeBuild.boots.nameAr : activeBuild.boots.name}
                        </span>
                      </div>
                    </div>

                    {/* Situational */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-slate-400">{lang === 'ar' ? 'أدوات حسب الموقف:' : 'Situational:'}</span>
                      {activeBuild.situationalItems.map((sit, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1.5 px-2 py-1 bg-[#0a0f1a] border border-white/10 text-slate-200"
                        >
                          {getItemIcon(sit.itemId) && (
                            <img loading="lazy" decoding="async" src={getItemIcon(sit.itemId)!} alt={sit.name} className="w-4 h-4" />
                          )}
                          <span>{lang === 'ar' ? sit.nameAr : sit.name}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Runes & Matchups */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-[#0a0f1a] border border-white/10 space-y-2.5">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#c89b3c]">
                        {lang === 'ar' ? 'الرونز (Runes)' : 'Runes Setup'}
                      </div>
                      <div className="text-sm font-bold text-white">
                        Keystone: <span className="text-[#c89b3c]">{activeBuild.runes.keystone}</span>
                        {lang === 'ar' && <span className="text-xs text-slate-400 ms-1.5">({activeBuild.runes.keystoneAr})</span>}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeBuild.runes.primaryRunes.map((r) => (
                          <span key={r} className="px-2 py-0.5 text-[11px] bg-white/5 border border-white/10 text-slate-200">
                            {r}
                          </span>
                        ))}
                        {activeBuild.runes.secondaryRunes.map((r) => (
                          <span key={r} className="px-2 py-0.5 text-[11px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                            {r}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 bg-[#0a0f1a] border border-white/10 space-y-2.5">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                        <span>{lang === 'ar' ? 'المواجهات (Matchups)' : 'Matchups'}</span>
                      </div>
                      <div className="text-xs space-y-1.5">
                        <div>
                          <span className="text-rose-400 font-semibold">{lang === 'ar' ? 'صعب ضد: ' : 'Counters: '}</span>
                          <span className="text-slate-200">{activeBuild.counters.join(' • ')}</span>
                        </div>
                        <div>
                          <span className="text-emerald-400 font-semibold">{lang === 'ar' ? 'قوي ضد: ' : 'Strong vs: '}</span>
                          <span className="text-slate-200">{activeBuild.strongAgainst.join(' • ')}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Skill Level Order Matrix */}
                  <div className="space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {lang === 'ar' ? 'ترتيب المهارات حسب الليفل' : 'Skill Level Order'}
                    </div>
                    <div className="overflow-x-auto bg-[#0a0f1a] border border-white/10 p-2.5">
                      <div className="flex gap-1 min-w-max">
                        {activeBuild.skillOrder15Or18.map((sk, idx) => (
                          <div key={idx} className="flex flex-col items-center w-6">
                            <span className="text-[9px] text-slate-500 mb-1">{idx + 1}</span>
                            <span
                              className={`w-6 h-6 flex items-center justify-center text-[11px] font-display font-bold border ${
                                sk === 'R'
                                  ? 'bg-[#c89b3c]/25 border-[#c89b3c] text-[#c89b3c]'
                                  : sk === activeBuild.skillPriority[0]
                                  ? 'bg-[#00c8ff]/20 border-[#00c8ff]/50 text-[#00c8ff]'
                                  : 'bg-white/5 border-white/10 text-slate-300'
                              }`}
                            >
                              {sk}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Egyptian Tips */}
                  <div className="p-4 bg-[#111827] border-s-2 space-y-2" style={{ borderInlineStartColor: accent }}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5" style={{ color: accent }} />
                        {lang === 'ar' ? 'نصايح وتريكات البطل' : 'Pro Tips & Tricks'}
                      </span>
                      {activeBuild.creatorCredit && (
                        <span className="text-[11px] text-slate-400">
                          {lang === 'ar' ? `ترشيح: ${activeBuild.creatorCredit}` : `Pick by: ${activeBuild.creatorCredit}`}
                        </span>
                      )}
                    </div>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-300">
                      {(lang === 'ar' ? activeBuild.tipsAr : activeBuild.tipsEn).map((tip, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        /* Tricks & Mechanics List */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {gameTricks.map((t) => (
            <div key={t.id} className="esports-panel p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] px-2 py-0.5 bg-white/5 border border-white/10 text-[#c89b3c] font-bold">
                    {t.subject}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {lang === 'ar' ? `${t.categoryAr} • ${t.difficulty}` : `${t.categoryEn} • ${t.difficultyEn}`}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white">
                  {lang === 'ar' ? t.titleAr : t.titleEn}
                </h3>
                <ol className="space-y-2 text-xs sm:text-sm text-slate-300">
                  {(lang === 'ar' ? t.stepsAr : t.stepsEn).map((st, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="font-display font-bold text-[#c89b3c]">0{idx + 1}</span>
                      <span>{st}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="p-3 bg-[#0a0f1a] border border-white/10 text-xs text-emerald-300">
                <span className="font-bold">{lang === 'ar' ? 'ملحوظة احترافية: ' : 'Pro Note: '}</span>
                {lang === 'ar' ? t.proNoteAr : t.proNoteEn}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
