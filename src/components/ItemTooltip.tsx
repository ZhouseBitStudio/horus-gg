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
      const left = Math.max(8, Math.min(cr.left + cr.width / 2 - w / 2, vw - 8 - w));
      let below = cr.top < h + 16;
      let top = below ? cr.bottom + 10 : cr.top - h - 10;
      if (below && top + h > vh - 8) {
        below = false;
        top = cr.top - h - 10;
      }
      setPos({ left: Math.round(left), top: Math.round(Math.max(8, top)), below });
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
      className="relative inline-flex"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        onClick={() => setPinned((p) => !p)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setPinned(false);
            setHovered(false);
          }
        }}
        className="inline-flex"
      >
        {children}
      </div>

      {open &&
        createPortal(
          <div
            ref={tooltipRef}
            role="tooltip"
            className={`fixed z-[999] w-72 sm:w-80 max-w-[calc(100vw-16px)] p-4 rounded-md border space-y-2.5 ${
              pinned ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
            style={{
              left: pos ? pos.left : 0,
              top: pos ? pos.top : 0,
              visibility: pos ? 'visible' : 'hidden',
              backgroundColor: 'var(--tooltip-bg)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
          {/* Header */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {iconSrc && (
                <img src={iconSrc} alt="" className="w-9 h-9 rounded border shrink-0" style={{ borderColor: 'var(--border-subtle)' }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              )}
              <div className="min-w-0">
                <div className="font-display text-[13px] font-extrabold leading-snug">{displayTitle}</div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span
                    className="text-[11px] font-bold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {categoryLabel || (lang !== 'en' ? 'أداة' : 'Item')}
                  </span>
                  {gold ? (
                    <span dir="ltr" className="inline-flex items-center gap-1 text-[11px] font-mono-code font-bold tabular-nums" style={{ color: 'var(--price-gold)' }}>
                      <Coins className="w-3 h-3" />
                      {gold.toLocaleString('en-US')}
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
                aria-label={lang !== 'en' ? 'إغلاق' : 'Close'}
                className="min-h-10 min-w-10 -m-1 rounded inline-flex items-center justify-center hover:bg-[var(--bg-elevated)] cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Role Note */}
          {note && (
            <div className="px-2.5 py-1.5 rounded border-s-2 text-[11px] font-semibold leading-relaxed" style={{ borderColor: 'var(--brand-gold)', backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}>
              {note}
            </div>
          )}

          {/* Structured Stats Chips */}
          {statsList.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {statsList.map((st, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded text-[11px] font-bold border"
                  style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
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
