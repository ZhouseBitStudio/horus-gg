import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Coins, X } from 'lucide-react';
import { getItemIcon } from '../data/cdn';
import type { WildRiftItemMeta } from '../data/wildRiftItems';
import { LOL_ITEMS_AR, WR_ITEMS_AR } from '../data/itemDescriptionsAr';
import type { DDragonItemInfo } from '../services/riotApi';
import type { Lang } from '../types';

interface ItemTooltipProps {
  game?: 'wild-rift' | 'lol-pc';
  itemId?: string;
  name: string;
  nameAr?: string;
  itemData?: DDragonItemInfo;
  wrItemData?: WildRiftItemMeta;
  customNoteAr?: string;
  customNoteEn?: string;
  customIconSrc?: string;
  categoryLabel?: string;
  lang: Lang;
  className?: string;
  children: React.ReactNode;
}

function parseDDragonStats(html: string): { stats: string[]; body: string } {
  const statsMatch = html.match(/<stats>([\s\S]*?)<\/stats>/i);
  const statsRaw = statsMatch ? statsMatch[1] : '';
  const stats = statsRaw
    .split(/<br\s*\/?>/i)
    .map((s) => s.replace(/<[^>]+>/g, '').trim())
    .filter(Boolean);

  const withoutStats = html.replace(/<stats>[\s\S]*?<\/stats>/gi, '');
  const body = withoutStats
    .replace(/<br\s*\/?>/gi, ' • ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return { stats, body };
}


const DAMAGE_PATTERN = new RegExp(
  '(\\b(?:magic|true|physical) damage\\b|\\bcritical strike\\b|' +
    'الضرر (?:السحري|الحقيقي|الفيزيائي|النقدي)|ضرر (?:سحري|حقيقي|فيزيائي|نقدي)|' +
    'ضربة (?:حاسمة|ناقدة))',
  'gi'
);

function damageClass(token: string): string | null {
  const t = token.toLowerCase();
  if (t.includes('magic') || t.includes('سحري')) return 'dmg-magic';
  if (t.includes('true') || t.includes('حقيقي')) return 'dmg-true';
  if (t.includes('physical') || t.includes('فيزيائي') || t.includes('نقدي')) return 'dmg-phys';
  if (t.includes('critical') || t.includes('حاسمة') || t.includes('ناقدة')) return 'dmg-crit';
  return null;
}

const DamageText: React.FC<{ text: string }> = ({ text }) => {
  if (!text) return null;
  const re = new RegExp(DAMAGE_PATTERN.source, 'gi');
  const nodes: React.ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = re.exec(text)) !== null) {
    if (match.index > last) {
      nodes.push(<React.Fragment key={`t${key++}`}>{text.slice(last, match.index)}</React.Fragment>);
    }
    const cls = damageClass(match[0]);
    nodes.push(
      cls ? (
        <span key={`d${key++}`} className={`dmg-chip ${cls}`}>
          {match[0]}
        </span>
      ) : (
        <React.Fragment key={`m${key++}`}>{match[0]}</React.Fragment>
      )
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) {
    nodes.push(<React.Fragment key={`t${key++}`}>{text.slice(last)}</React.Fragment>);
  }
  return <>{nodes}</>;
};

export const ItemTooltip: React.FC<ItemTooltipProps> = ({
  game = 'lol-pc',
  itemId,
  name,
  nameAr,
  itemData,
  wrItemData,
  customNoteAr,
  customNoteEn,
  customIconSrc,
  categoryLabel,
  lang,
  className,
  children,
}) => {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number; below: boolean } | null>(null);

  useEffect(() => {
    if (!pinned) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (containerRef.current?.contains(target)) return;
      if (tooltipRef.current?.contains(target)) return;
      setPinned(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [pinned]);

  const open = hovered || pinned;

  // The tooltip is portaled to <body> and positioned fixed, so a card with
  // overflow-hidden can never clip it. Clamp to the viewport and flip below
  // when there is not enough room above the trigger.
  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    const measure = () => {
      const el = tooltipRef.current;
      const c = containerRef.current;
      if (!el || !c) return;
      const cr = c.getBoundingClientRect();
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const headerSafe = 68;
      const left = Math.max(8, Math.min(cr.left + cr.width / 2 - w / 2, vw - 8 - w));
      let below = cr.top < h + headerSafe + 12;
      let top = below ? cr.bottom + 10 : cr.top - h - 10;
      if (below && top + h > vh - 8) {
        below = false;
        top = cr.top - h - 10;
      }
      setPos({ left: Math.round(left), top: Math.round(Math.max(below ? 8 : headerSafe, top)), below });
    };
    measure();
    window.addEventListener('scroll', measure, true);
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('scroll', measure, true);
      window.removeEventListener('resize', measure);
    };
  }, [open, lang, pinned]);

  const isWR = game === 'wild-rift' && Boolean(wrItemData);
  const officialName = isWR ? wrItemData!.name : itemData?.name;
  const gold = isWR ? wrItemData!.gold : itemData?.gold?.total;

  const parsedDDragon = itemData?.description ? parseDDragonStats(itemData.description) : { stats: [], body: '' };
  const arOverride =
    lang !== 'en' && itemId
      ? game === 'wild-rift'
        ? WR_ITEMS_AR[itemId]
        : LOL_ITEMS_AR[itemId]
      : undefined;

  const statsList = arOverride
    ? arOverride.statsAr
    : isWR
      ? lang !== 'en'
        ? wrItemData!.statsAr
        : wrItemData!.statsEn
      : parsedDDragon.stats;

  const passiveText = arOverride
    ? arOverride.descAr
    : isWR
      ? lang !== 'en'
        ? wrItemData!.passiveAr
        : wrItemData!.passiveEn
      : parsedDDragon.body || itemData?.plaintext || '';

  const note = lang !== 'en' ? customNoteAr : customNoteEn;
  const iconSrc = customIconSrc || getItemIcon(itemId);

  const displayTitle =
    (lang !== 'en'
      ? [nameAr, officialName && officialName !== nameAr ? officialName : null]
          .filter(Boolean)
          .join(' • ')
      : officialName || name) || name;

  return (
    <div
      ref={containerRef}
      className={className ? `relative flex ${className}` : 'relative inline-flex'}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        onClick={() => setPinned((p) => !p)}
        className={className ? 'flex w-full' : 'inline-flex'}
      >
        {children}
      </div>

      {open &&
        createPortal(
          <div
            ref={tooltipRef}
            role="tooltip"
            dir={lang !== 'en' ? 'rtl' : 'ltr'}
            className={`fixed z-[999] w-72 sm:w-80 max-w-[calc(100vw-16px)] p-4 rounded-2xl shadow-2xl border space-y-2.5 text-start ${
              pinned ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
            style={{
              left: pos ? pos.left : 0,
              top: pos ? pos.top : 0,
              visibility: pos ? 'visible' : 'hidden',
              backgroundColor: 'var(--tooltip-bg)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
          {/* Header */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              {iconSrc && (
                <img src={iconSrc} alt={name} className="w-9 h-9 rounded-lg shrink-0 object-cover" />
              )}
              <div className="min-w-0 flex-1">
                <div className="text-xs font-extrabold leading-snug break-words">{displayTitle}</div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                  <span
                    className="text-[10px] font-bold uppercase truncate"
                    style={{ color: game === 'wild-rift' ? '#0ac8b9' : '#0284c7' }}
                  >
                    {categoryLabel || (lang !== 'en' ? 'أداة' : 'Item')}
                  </span>
                  {gold ? (
                    <span dir="ltr" className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-400 tabular-nums shrink-0">
                      <Coins className="w-3 h-3" />
                      {gold}g
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            {pinned && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPinned(false);
                }}
                className="p-1 rounded-full hover:bg-white/10 cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Role Note */}
          {note && (
            <div className="px-2.5 py-1.5 rounded-lg bg-emerald-500/12 text-[11px] font-semibold text-emerald-400 leading-relaxed">
              {note}
            </div>
          )}

          {/* Structured Stats Chips */}
          {statsList.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {statsList.map((st, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-md text-[10px] font-bold"
                  style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
                >
                  {st}
                </span>
              ))}
            </div>
          )}

          {/* Passive / Effect */}
          {passiveText && (
            <p
              className="text-[11px] leading-relaxed pt-1 border-t"
              style={{ color: 'var(--text-secondary)', borderColor: 'var(--border-subtle)' }}
            >
              <DamageText text={passiveText} />
            </p>
          )}
          </div>,
          document.body
        )}
    </div>
  );
};
