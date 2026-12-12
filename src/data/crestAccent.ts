import { useEffect, useState } from 'react';
import { teamAccent } from './teamAccents';

// The card behind a player is the team's own colour, taken from the team's crest
// rather than from a hand-kept list, so a team that joins the site tomorrow gets
// its colour without anyone editing a map. The crest's marks are read on a small
// canvas, the most vivid cluster wins, and that colour is lifted to a bold version
// of itself: a card should read as Anubis red at a glance, not a brick red.
//
// Two rules keep it usable rather than merely bright: saturation has a floor so
// the colour stays an identity colour, and luminance has a ceiling that holds a
// contrast ratio against white, which is what keeps the face and the name band
// legible on top of it.

type Rgb = { r: number; g: number; b: number };

const CACHE = new Map<string, string>();

const toHex = ({ r, g, b }: Rgb): string =>
  '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

const rgbToHsl = ({ r, g, b }: Rgb): { h: number; s: number; l: number } => {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === rn) h = ((gn - bn) / d) % 6;
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  h *= 60;
  if (h < 0) h += 360;
  return { h, s, l };
};

const hslToRgb = (h: number, s: number, l: number): Rgb => {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  const [r1, g1, b1] =
    hp < 1 ? [c, x, 0] : hp < 2 ? [x, c, 0] : hp < 3 ? [0, c, x] : hp < 4 ? [0, x, c] : hp < 5 ? [x, 0, c] : [c, 0, x];
  const m = l - c / 2;
  return { r: (r1 + m) * 255, g: (g1 + m) * 255, b: (b1 + m) * 255 };
};

const luminance = ({ r, g, b }: Rgb): number => {
  const f = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};

// White text or a face on this colour needs 4.5:1; darken in small steps until it holds.
const withContrastFloor = (rgb: Rgb, ratio = 4.5): Rgb => {
  const { h, s } = rgbToHsl(rgb);
  let { l } = rgbToHsl(rgb);
  for (let i = 0; i < 40; i += 1) {
    const candidate = hslToRgb(h, s, l);
    if (1.05 / (luminance(candidate) + 0.05) >= ratio) return candidate;
    l -= 0.02;
    if (l <= 0.16) break;
  }
  return hslToRgb(h, s, Math.max(0.16, l));
};

// The crest's own colour, pushed to a bold version of itself.
const boldIdentity = (rgb: Rgb): Rgb => {
  const { h, s, l } = rgbToHsl(rgb);
  const boldS = Math.min(0.95, Math.max(0.8, s));
  const boldL = Math.min(0.48, Math.max(0.36, l));
  return withContrastFloor(hslToRgb(h, boldS, boldL));
};

const dominantFromCanvas = (ctx: CanvasRenderingContext2D, size: number): Rgb | undefined => {
  const { data } = ctx.getImageData(0, 0, size, size);
  const buckets = new Map<number, { weight: number; r: number; g: number; b: number }>();
  let sampled = 0;
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 128) continue;
    const px = { r: data[i], g: data[i + 1], b: data[i + 2] };
    const { h, s, l } = rgbToHsl(px);
    sampled += 1;
    if (l > 0.93 || l < 0.06 || s < 0.22) continue;
    const key = Math.floor(h / 15);
    const weight = s * s;
    const cur = buckets.get(key);
    if (cur) {
      cur.weight += weight;
      cur.r += px.r * weight;
      cur.g += px.g * weight;
      cur.b += px.b * weight;
    } else {
      buckets.set(key, { weight, r: px.r * weight, g: px.g * weight, b: px.b * weight });
    }
  }
  if (!buckets.size || !sampled) return undefined;
  let best: { weight: number; r: number; g: number; b: number } | undefined;
  buckets.forEach((v) => {
    if (!best || v.weight > best.weight) best = v;
  });
  if (!best) return undefined;
  const chosen = best as { weight: number; r: number; g: number; b: number };
  if (chosen.weight < sampled * 0.01) return undefined;
  return { r: chosen.r / chosen.weight, g: chosen.g / chosen.weight, b: chosen.b / chosen.weight };
};

// Read the crest once, keep the answer for the session, and never block the card on it.
export const boldAccentFromCrest = (url?: string): Promise<string | undefined> => {
  if (!url) return Promise.resolve(undefined);
  const cached = CACHE.get(url);
  if (cached) return Promise.resolve(cached);
  return new Promise((resolve) => {
    const size = 64;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const finish = (value?: string) => {
      if (value) CACHE.set(url, value);
      resolve(value);
    };
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return finish(undefined);
        ctx.drawImage(img, 0, 0, size, size);
        const dominant = dominantFromCanvas(ctx, size);
        if (!dominant) return finish(undefined);
        return finish(toHex(boldIdentity(dominant)));
      } catch {
        // A crest served from another origin without CORS taints the canvas; the
        // card keeps the fallback colour rather than showing a wrong one.
        return finish(undefined);
      }
    };
    img.onerror = () => finish(undefined);
    img.src = url;
  });
};


const hexToRgb = (hex: string): Rgb | undefined => {
  const m = /^#?([a-f\d]{6})$/i.exec(hex.trim());
  if (!m) return undefined;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
};

// The card's backdrop: the same team colour, deep at one end and bright at the
// other. It is the card's own background layer, behind the player. Nothing is laid
// over the portrait itself.
export const accentGradient = (tone: string): string => {
  const rgb = hexToRgb(tone);
  if (!rgb) return tone;
  const { h, s, l } = rgbToHsl(rgb);
  const deep = hslToRgb(h, Math.min(0.95, s * 1.02), Math.max(0.1, l * 0.52));
  const bright = hslToRgb(h, Math.min(1, s * 1.06), Math.min(0.6, l * 1.34));
  return `linear-gradient(165deg, ${toHex(deep)} 0%, ${toHex(rgb)} 52%, ${toHex(bright)} 100%)`;
};

export const useTeamAccent = (teamName?: string, crestUrl?: string): string => {
  const fallback = teamAccent(teamName);
  const [accent, setAccent] = useState<string>(() => (crestUrl && CACHE.get(crestUrl)) || fallback);
  useEffect(() => {
    let alive = true;
    const cached = crestUrl ? CACHE.get(crestUrl) : undefined;
    if (cached) {
      setAccent(cached);
      return () => {
        alive = false;
      };
    }
    setAccent(fallback);
    boldAccentFromCrest(crestUrl).then((colour) => {
      if (alive && colour) setAccent(colour);
    });
    return () => {
      alive = false;
    };
  }, [crestUrl, fallback]);
  return accent;
};
