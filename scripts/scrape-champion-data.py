#!/usr/bin/env python3
"""Regenerate src/data/championLiveData.ts from public sources.

Sources
  LoL PC    : lolalytics.com  (/lol/<champion>/build/ and /lol/<champion>/counters/)
              Emerald+ bracket. Core items, boots, keystone, starting items, summoner
              spells, and measured win rate per matchup (top 4 / bottom 4).
  Wild Rift : wildriftfire.com/guide/<champion>
              Items, boots, runes, spells, and the guide's "Countered By" list.
              WildRiftFire publishes one direction only, so "strong against" is the
              inverse of the countered-by relation across every guide.

Usage
  python3 scripts/scrape-champion-data.py            # scrape everything (a few minutes)
  python3 scripts/scrape-champion-data.py --emit     # rebuild the TS file from the cache

The raw scrape is cached under .cache/champion-scrape/ so re-emitting is cheap.
Nothing here invents a value: a field the source does not publish is left out.
"""

import argparse
import datetime
import html as html_lib
import json
import os
import re
import time
import urllib.error
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, '.cache', 'champion-scrape')
UA = ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
      '(KHTML, like Gecko) Chrome/120.0 Safari/537.36')

WR_ALIAS = {
    'wukong': 'MonkeyKing', 'nunu-and-willump': 'Nunu', 'nunu-amp-willump': 'Nunu',
    'renata-glasc': 'Renata', 'dr-mundo': 'DrMundo', 'jarvan-iv': 'JarvanIV',
    'lee-sin': 'LeeSin', 'master-yi': 'MasterYi', 'miss-fortune': 'MissFortune',
    'twisted-fate': 'TwistedFate', 'xin-zhao': 'XinZhao', 'aurelion-sol': 'AurelionSol',
}
ITEM_ALIAS = {'staffofflowingwater': 'staffofflowingwaters'}
SPELL_MAP = {
    'Flash': 'SummonerFlash', 'Ignite': 'SummonerDot', 'Teleport': 'SummonerTeleport',
    'Heal': 'SummonerHeal', 'Barrier': 'SummonerBarrier', 'Exhaust': 'SummonerExhaust',
    'Ghost': 'SummonerHaste', 'Cleanse': 'SummonerBoost', 'Smite': 'SummonerSmite',
}
BOOT_RE = re.compile(r'(Shoes|Greaves|Boots|Treads|Steelcaps|Lucidity|Sneakers)', re.I)
LOL_LABELS = ['Skill Priority', 'Summoner Spells', 'Skill Order', 'Primary Runes', 'Secondary',
              'Stat Mods', 'Starting Items', 'Core Build', 'Item 4', 'Item 5', 'Item 6']
CNT_ROW = re.compile(r'\|([^|]+?)\|([\d.]+)\|%\|VS\|\u0394\|1\|[^|]*\|\s*\u2022\s*\|'
                     r'\u0394\|2\|[^|]*\|([\d.]+)\|%\|VS\|([\d,]+) Games\|')
WR_JUNK = ('Item Build', 'Spells & Runes', 'Situational Items', 'is Countered By',
           'Synergizes With', 'Skill Order', 'Abilities', 'How to play', 'Statistics')


def norm(s):
    return re.sub(r'[^a-z0-9]', '', s.lower())


def fetch(url, tries=3):
    for attempt in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA,
                                                       'Accept-Language': 'en-US,en;q=0.9'})
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read().decode('utf-8', 'ignore')
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            time.sleep(2 + 2 * attempt)
        except Exception:
            time.sleep(2 + 2 * attempt)
    return None


def cached(kind, slug, url):
    os.makedirs(os.path.join(CACHE, kind), exist_ok=True)
    path = os.path.join(CACHE, kind, slug + '.html')
    if os.path.exists(path):
        return open(path, encoding='utf-8', errors='ignore').read()
    body = fetch(url)
    if body:
        open(path, 'w', encoding='utf-8').write(body)
    time.sleep(0.5)
    return body


def text_of(h):
    t = re.sub(r'<script[^>]*>.*?</script>', ' ', h, flags=re.S)
    t = re.sub(r'<style[^>]*>.*?</style>', ' ', t, flags=re.S)
    t = re.sub(r'<[^>]+>', '|', t)
    t = re.sub(r'\|+', '|', t)
    return html_lib.unescape(t)


def imgs(seg):
    out = []
    for m in re.finditer(r'<img[^>]*?src="([^"]+)"[^>]*?alt="([^"]*)"', seg):
        iid = re.search(r'/(\d+)\.webp', m.group(1))
        out.append((html_lib.unescape(m.group(2)), iid.group(1) if iid else ''))
    return out


def lol_sections(h):
    first = []
    for lab in LOL_LABELS:
        m = re.search(re.escape(lab), h)
        if m:
            first.append((m.start(), lab))
    first.sort()
    secs = {}
    for k, (p, lab) in enumerate(first):
        q = first[k + 1][0] if k + 1 < len(first) else p + 6000
        secs[lab] = imgs(h[p:min(q, p + 6000)])
    return secs


def ddragon_champions():
    versions = json.loads(fetch('https://ddragon.leagueoflegends.com/api/versions.json'))
    data = json.loads(fetch('https://ddragon.leagueoflegends.com/cdn/%s/data/en_US/champion.json'
                            % versions[0]))['data']
    return versions[0], data


def wr_item_catalog():
    catalog = {}
    for fn in ('wildRiftItemsPart1.ts', 'wildRiftItemsPart2.ts'):
        txt = open(os.path.join(ROOT, 'src', 'data', fn), encoding='utf-8').read()
        for m in re.finditer(r'"id":\s*"([^"]+)",\s*\n\s*"name":\s*"([^"]+)"', txt):
            catalog[norm(m.group(2))] = (m.group(1), m.group(2))
    return catalog


def scrape_lol(ids):
    out = {}
    for cid in ids:
        slug = 'wukong' if cid == 'MonkeyKing' else cid.lower()
        build = cached('lol', slug, 'https://lolalytics.com/lol/%s/build/' % slug)
        if not build or 'win rate in Emerald' not in build:
            print('lol: no build page for', slug)
            continue
        counters = cached('lol-counters', slug, 'https://lolalytics.com/lol/%s/counters/' % slug)
        secs = lol_sections(build)
        t = text_of(build)
        rec = {'slug': slug, 'sections': {k: v for k, v in secs.items()}}
        m = re.search(r'has a ([\d.]+)% win rate in Emerald\+ on Patch ([\d.]+)', t)
        if m:
            rec['winRate'] = float(m.group(1)); rec['patch'] = m.group(2)
        m = re.search(r'rank (\d+) of (\d+) and graded (\S+) Tier', t)
        if m:
            rec['rank'] = int(m.group(1)); rec['tier'] = m.group(3)
        rec['counters'] = [{'vs': html_lib.unescape(a), 'wr': float(b), 'games': int(d.replace(',', ''))}
                           for a, b, c, d in CNT_ROW.findall(text_of(counters))] if counters else []
        out[cid] = rec
        print('lol', cid, 'counters', len(rec['counters']))
    return out


def wr_sections(h):
    toks = [x.strip() for x in text_of(h).split('|') if x.strip()]

    def is_label(tok):
        if tok in ('Starting Item', 'Core Items', 'Boots', 'Final Build', 'Summoner Spells', 'Runes'):
            return True
        return any(tok.endswith(s) for s in ('Situational Items', ' is Countered By', ' Synergizes With',
                                             'Item Build', 'Spells & Runes', 'Abilities'))

    start = next((i for i, t in enumerate(toks) if t.endswith('Item Build')), None)
    if start is None:
        return {}
    out, cur = {}, None
    for tok in toks[start:]:
        if is_label(tok):
            cur = tok
            out.setdefault(cur, [])
        elif cur is not None:
            out[cur].append(tok)
    return out


def clean(vals, n=None):
    names = [v for v in vals if v not in ('vs', 'OR', 'or', 'Subscribe', 'Follow', 'Join')
             and not any(j in v for j in WR_JUNK)]
    return names[:n] if n else names


def scrape_wr(slugs):
    out = {}
    for slug in slugs:
        h = cached('wr', slug, 'https://www.wildriftfire.com/guide/%s' % slug)
        if not h:
            print('wr: no guide for', slug)
            continue
        sec = wr_sections(h)

        def get(kind):
            if kind in sec:
                return sec[kind]
            for k, v in sec.items():
                if k.endswith(kind):
                    return v
            return []

        sit, cur, buf, pairs = get('Situational Items'), None, [], []
        for tok in sit:
            if tok.startswith('vs '):
                if cur:
                    pairs.append([cur, buf])
                cur, buf = tok, []
            elif cur:
                buf.append(tok)
        if cur:
            pairs.append([cur, buf])
        out[slug] = {
            'startingItems': clean(get('Starting Item'), 3),
            'coreItems': clean(get('Core Items'), 5),
            'boots': clean(get('Boots'), 1),
            'finalBuild': clean(get('Final Build'), 8),
            'spells': clean(get('Summoner Spells'), 2),
            'runes': clean(get('Runes'), 6),
            'situational': pairs,
            'counteredBy': clean(get('is Countered By'), 5),
        }
        m = re.search(r'Patch ([\d.a-z]+)', h)
        out[slug]['patch'] = m.group(1) if m else None
        print('wr', slug, 'items', len(out[slug]['finalBuild']))
    return out


def build_records(champs, lol_raw, wr_raw, catalog):
    by_name, by_norm_id = {}, {}
    for cid, d in champs.items():
        by_name[norm(d['name'])] = cid
        by_norm_id[norm(cid)] = cid

    def name_to_id(name):
        n = norm(name)
        return by_name.get(n) or by_norm_id.get(n)

    lol, wr = {}, {}
    for cid, d in lol_raw.items():
        secs = d['sections']
        core = [(a, i) for a, i in secs.get('Core Build', []) if i]
        if not core:
            continue
        boots = next((c for c in core if BOOT_RE.search(c[0])), None)
        items = [c for c in core if c != boots]
        extra = [(a, i) for a, i in secs.get('Item 4', []) if i and (a, i) not in core]
        if extra:
            items.append(extra[0])
        runes = [a for a, i in secs.get('Primary Runes', []) if i]
        cnt = [c for c in d.get('counters', []) if c['vs'] != champs[cid]['name']]
        strong = sorted([c for c in cnt if c['wr'] > 50], key=lambda c: -c['wr'])[:4]
        weak = sorted([c for c in cnt if c['wr'] < 50], key=lambda c: c['wr'])[:4]
        lol[cid] = {
            'winRate': d.get('winRate'), 'tier': d.get('tier'), 'rank': d.get('rank'),
            'keystone': runes[0] if runes else None,
            'startingItems': [{'id': i, 'name': a} for a, i in secs.get('Starting Items', []) if i],
            'items': [{'id': i, 'name': a} for a, i in items],
            'boots': {'id': boots[1], 'name': boots[0]} if boots else None,
            'spells': [SPELL_MAP[a] for a, i in secs.get('Summoner Spells', []) if a in SPELL_MAP],
            'strongAgainst': [{'id': name_to_id(c['vs']) or c['vs'], 'wr': c['wr'], 'games': c['games']}
                              for c in strong],
            'counteredBy': [{'id': name_to_id(c['vs']) or c['vs'], 'wr': c['wr'], 'games': c['games']}
                            for c in weak],
        }

    for slug, d in wr_raw.items():
        cid = WR_ALIAS.get(slug) or by_norm_id.get(norm(slug))
        if not cid:
            print('wr: unmapped champion', slug)
            continue

        def item(nm):
            e = catalog.get(ITEM_ALIAS.get(norm(nm), norm(nm)))
            return {'id': e[0], 'name': e[1]} if e else {'id': '', 'name': nm}

        boots = item(d['boots'][0]) if d.get('boots') else None
        items = [item(x) for x in d.get('finalBuild', []) if not (boots and norm(x) == norm(boots['name']))]
        wr[cid] = {
            'keystone': (d.get('runes') or [None])[0],
            'runes': d.get('runes', [])[1:5],
            'startingItems': [item(x) for x in d.get('startingItems', [])],
            'items': (items or [item(x) for x in d.get('coreItems', [])])[:6],
            'boots': boots,
            'spells': [SPELL_MAP[s] for s in d.get('spells', []) if s in SPELL_MAP],
            'strongAgainst': [],
            'counteredBy': [{'id': name_to_id(x) or x, 'wr': None, 'games': None}
                            for x in d.get('counteredBy', [])],
        }

    inverse = {}
    for cid, rec in wr.items():
        for m in rec['counteredBy']:
            if m['id'] in wr:
                inverse.setdefault(m['id'], set()).add(cid)
    for cid, rec in wr.items():
        rec['strongAgainst'] = [{'id': x, 'wr': None, 'games': None}
                                for x in sorted(inverse.get(cid, []))[:4]]
    return lol, wr


HEADER = '''// AUTO-GENERATED DATA - do not hand-edit.
// Regenerate with: python3 scripts/scrape-champion-data.py
// Sources (captured {date}):
//   LoL PC  : LoLalytics champion build + counters pages, Emerald+ bracket, patch {lolpatch}
//             https://lolalytics.com/lol/<champion>/build/  and  /lol/<champion>/counters/
//             Counters are measured win rates against each opponent; the lists below are the
//             4 highest (strong against) and 4 lowest (countered by).
//   Wild Rift: WildRiftFire champion guides, patch {wrpatch}
//             https://www.wildriftfire.com/guide/<champion>
//             Items, boots, runes, spells and the "Countered By" list come straight from the
//             guide. WildRiftFire publishes one direction only, so "strong against" is the
//             inverse of the countered-by relation across all {wrcount} guides.

export interface LiveItemRef {{
  id: string;
  name: string;
}}

export interface LiveMatchup {{
  id: string;
  wr?: number | null;
  games?: number | null;
}}

export interface LiveChampionData {{
  winRate?: number | null;
  tier?: string | null;
  rank?: number | null;
  keystone?: string | null;
  runes?: string[];
  startingItems: LiveItemRef[];
  items: LiveItemRef[];
  boots?: LiveItemRef | null;
  spells: string[];
  strongAgainst: LiveMatchup[];
  counteredBy: LiveMatchup[];
}}

export const CHAMPION_DATA_META = {{
  lol: {{
    source: 'LoLalytics',
    url: 'https://lolalytics.com/lol/{{champion}}/build/',
    patch: '{lolpatch}',
    bracket: 'Emerald+',
    capturedAt: '{date}',
  }},
  wildRift: {{
    source: 'WildRiftFire',
    url: 'https://www.wildriftfire.com/guide/{{champion}}',
    patch: '{wrpatch}',
    bracket: '-',
    capturedAt: '{date}',
  }},
}} as const;
'''


def q(s):
    return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"


def emit(lol, wr, lolpatch, wrpatch):
    def item(i):
        return '{ id: %s, name: %s }' % (q(i['id']), q(i['name']))

    def matchup(m):
        bits = ['id: %s' % q(m['id'])]
        if m.get('wr') is not None:
            bits.append('wr: %s' % m['wr'])
        if m.get('games') is not None:
            bits.append('games: %s' % m['games'])
        return '{ %s }' % ', '.join(bits)

    def champ(cid, d):
        o = ['  %s: {' % q(cid)]
        for key in ('winRate', 'tier', 'rank', 'keystone'):
            if d.get(key) is not None:
                o.append('    %s: %s,' % (key, q(d[key]) if isinstance(d[key], str) else d[key]))
        if d.get('runes'):
            o.append('    runes: [%s],' % ', '.join(q(x) for x in d['runes']))
        o.append('    startingItems: [%s],' % ', '.join(item(i) for i in d.get('startingItems', [])))
        o.append('    items: [%s],' % ', '.join(item(i) for i in d.get('items', [])))
        o.append('    boots: %s,' % (item(d['boots']) if d.get('boots') else 'null'))
        o.append('    spells: [%s],' % ', '.join(q(s) for s in d.get('spells', [])))
        o.append('    strongAgainst: [%s],' % ', '.join(matchup(m) for m in d.get('strongAgainst', [])))
        o.append('    counteredBy: [%s],' % ', '.join(matchup(m) for m in d.get('counteredBy', [])))
        o.append('  },')
        return '\n'.join(o)

    date = datetime.date.today().isoformat()
    parts = [HEADER.format(date=date, lolpatch=lolpatch, wrpatch=wrpatch, wrcount=len(wr))]
    parts.append('\nexport const LOL_CHAMPION_DATA: Record<string, LiveChampionData> = {')
    parts += [champ(cid, lol[cid]) for cid in sorted(lol)]
    parts.append('};\n')
    parts.append('export const WR_CHAMPION_DATA: Record<string, LiveChampionData> = {')
    parts += [champ(cid, wr[cid]) for cid in sorted(wr)]
    parts.append('};\n')
    out = os.path.join(ROOT, 'src', 'data', 'championLiveData.ts')
    open(out, 'w', encoding='utf-8').write('\n'.join(parts))
    print('wrote', out, len(lol), 'lol champions,', len(wr), 'wild rift champions')


def wr_roster():
    """The Wild Rift champions this site ships, from patchHistoryData.ts."""
    txt = open(os.path.join(ROOT, 'src', 'data', 'patchHistoryData.ts'), encoding='utf-8').read()
    m = re.search(r'WILD_RIFT_OFFICIAL_SLUGS = new Set<string>\(\[(.*?)\]\)', txt, re.S)
    return sorted(set(re.findall(r"'([a-z0-9-]+)'", m.group(1))))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--emit', action='store_true', help='only rebuild the TS file from cache')
    args = ap.parse_args()
    cache_file = os.path.join(CACHE, 'records.json')
    if args.emit:
        rec = json.load(open(cache_file, encoding='utf-8'))
        emit(rec['lol'], rec['wr'], rec['lolpatch'], rec['wrpatch'])
        return

    _, champs = ddragon_champions()
    lol_raw = scrape_lol(sorted(champs))
    wr_raw = scrape_wr(wr_roster())
    lol, wr = build_records(champs, lol_raw, wr_raw, wr_item_catalog())
    lolpatch = next(iter(lol_raw.values())).get('patch', '')
    wrpatch = next(iter(wr_raw.values())).get('patch') or ''
    os.makedirs(CACHE, exist_ok=True)
    json.dump({'lol': lol, 'wr': wr, 'lolpatch': lolpatch, 'wrpatch': wrpatch},
              open(cache_file, 'w', encoding='utf-8'), ensure_ascii=False)
    emit(lol, wr, lolpatch, wrpatch)


if __name__ == '__main__':
    main()
